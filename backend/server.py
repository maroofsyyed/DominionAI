from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
import os
import uuid
import httpx
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from jose import jwt, JWTError
from passlib.context import CryptContext
from emergentintegrations.llm.openai import LlmChat, UserMessage

load_dotenv()

app = FastAPI(title="Dominion API", version="1.0.0")

# Helper function to serialize MongoDB documents
def serialize_doc(doc):
    """Recursively serialize MongoDB document, converting ObjectIds to strings"""
    if doc is None:
        return None
    if isinstance(doc, list):
        return [serialize_doc(item) for item in doc]
    if isinstance(doc, dict):
        result = {}
        for key, value in doc.items():
            if key == "_id":
                result[key] = str(value)
            elif isinstance(value, (dict, list)):
                result[key] = serialize_doc(value)
            else:
                result[key] = value
        return result
    return doc

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database
MONGO_URL = os.environ.get("MONGO_URL", "mongodb://localhost:27017/dominion")
client = AsyncIOMotorClient(MONGO_URL)
db = client.dominion

# Auth
JWT_SECRET = os.environ.get("JWT_SECRET", "dominion-secret-key-2025")
ALGORITHM = "HS256"
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Emergent LLM Key
EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY", "")

# ============== MODELS ==============

class WaitlistEntry(BaseModel):
    email: str
    name: Optional[str] = None
    
class WaitlistResponse(BaseModel):
    id: str
    email: str
    name: Optional[str] = None
    joined_at: str
    position: int

class GoogleAuthRequest(BaseModel):
    access_token: str

class UserCreate(BaseModel):
    email: str
    name: str
    password: Optional[str] = None
    picture: Optional[str] = None
    auth_provider: str = "google"

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    picture: Optional[str] = None
    mobility_streak: int = 0
    total_workouts: int = 0
    created_at: str

class Exercise(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    category: str  # warmup, mobility, strength, cooldown
    target_joints: List[str] = []  # ankle, hip, thoracic, shoulder, etc.
    muscle_groups: List[str] = []
    video_url: Optional[str] = None
    thumbnail_url: Optional[str] = None
    duration_seconds: Optional[int] = None
    reps: Optional[int] = None
    sets: Optional[int] = None
    difficulty: str = "beginner"  # beginner, intermediate, advanced

class MobilityFlow(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    exercises: List[Exercise]
    duration_minutes: int
    target_joints: List[str]
    for_workout_type: str  # push, pull, legs, full_body

class Workout(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    type: str  # push, pull, legs, full_body, upper, lower
    exercises: List[Exercise]
    mobility_flow_id: str
    duration_minutes: int
    difficulty: str = "intermediate"

class Program(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    duration_weeks: int
    workouts_per_week: int
    schedule: Dict[str, str]  # day -> workout_id
    difficulty: str
    focus: str  # mobility, strength, hybrid

class WorkoutSession(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    workout_id: str
    mobility_completed: bool = False
    workout_completed: bool = False
    started_at: Optional[str] = None
    completed_at: Optional[str] = None
    exercises_completed: List[Dict[str, Any]] = []

class ChatMessage(BaseModel):
    message: str
    session_id: Optional[str] = None

# ============== AUTH HELPERS ==============

def create_token(user_id: str, email: str) -> str:
    expire = datetime.utcnow() + timedelta(days=30)
    payload = {"sub": user_id, "email": email, "exp": expire}
    return jwt.encode(payload, JWT_SECRET, algorithm=ALGORITHM)

async def get_current_user(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = authorization.split(" ")[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        user = await db.users.find_one({"id": user_id})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ============== WAITLIST ENDPOINTS ==============

# Google Form configuration
GOOGLE_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSd_A2EldfESh478qSN8xM5SnIVarUwHoFvIPawFAt2ZMB3X1g/formResponse"
GOOGLE_FORM_EMAIL_FIELD = "entry.1726793490"
GOOGLE_FORM_NAME_FIELD = "entry.42637062"

async def submit_to_google_form(email: str, name: str = None):
    """Submit waitlist entry to Google Form"""
    try:
        form_data = {
            GOOGLE_FORM_EMAIL_FIELD: email,
            GOOGLE_FORM_NAME_FIELD: name or ""
        }
        async with httpx.AsyncClient() as client:
            await client.post(GOOGLE_FORM_URL, data=form_data, timeout=10.0)
        return True
    except Exception as e:
        print(f"Google Form submission error: {e}")
        return False

@app.post("/api/waitlist")
async def join_waitlist(entry: WaitlistEntry):
    """Join the waitlist with email - saves to MongoDB and Google Form"""
    try:
        # Check if email already exists
        existing = await db.waitlist.find_one({"email": entry.email.lower()})
        if existing:
            position = await db.waitlist.count_documents({"joined_at": {"$lte": existing["joined_at"]}})
            return {
                "message": "You're already on the waitlist!",
                "id": existing["id"],
                "email": existing["email"],
                "name": existing.get("name"),
                "joined_at": existing["joined_at"],
                "position": position,
                "already_registered": True
            }
        
        # Get current waitlist count for position
        count = await db.waitlist.count_documents({})
        position = count + 1
        
        # Create new waitlist entry in MongoDB
        waitlist_id = str(uuid.uuid4())
        new_entry = {
            "id": waitlist_id,
            "email": entry.email.lower(),
            "name": entry.name,
            "joined_at": datetime.utcnow().isoformat(),
            "position": position
        }
        await db.waitlist.insert_one(new_entry)
        
        # Also submit to Google Form (non-blocking)
        await submit_to_google_form(entry.email.lower(), entry.name)
        
        return {
            "message": "Welcome to the Dominion waitlist!",
            "id": waitlist_id,
            "email": entry.email.lower(),
            "name": entry.name,
            "joined_at": new_entry["joined_at"],
            "position": position,
            "already_registered": False
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/waitlist/count")
async def get_waitlist_count():
    """Get total waitlist count"""
    count = await db.waitlist.count_documents({})
    return {"count": count}

@app.get("/api/waitlist/check/{email}")
async def check_waitlist(email: str):
    """Check if email is on waitlist"""
    existing = await db.waitlist.find_one({"email": email.lower()})
    if existing:
        position = await db.waitlist.count_documents({"joined_at": {"$lte": existing["joined_at"]}})
        return {
            "on_waitlist": True,
            "position": position,
            "joined_at": existing["joined_at"]
        }
    return {"on_waitlist": False}

# ============== AUTH ENDPOINTS ==============

@app.post("/api/auth/google")
async def google_auth(request: GoogleAuthRequest):
    """Authenticate with Google OAuth"""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                "https://www.googleapis.com/oauth2/v3/userinfo",
                headers={"Authorization": f"Bearer {request.access_token}"}
            )
            if response.status_code != 200:
                raise HTTPException(status_code=400, detail="Invalid Google token")
            
            google_user = response.json()
            email = google_user.get("email")
            name = google_user.get("name", email.split("@")[0])
            picture = google_user.get("picture")
            
            # Check if user exists
            existing_user = await db.users.find_one({"email": email})
            
            if existing_user:
                # Update user info
                await db.users.update_one(
                    {"email": email},
                    {"$set": {"name": name, "picture": picture, "last_login": datetime.utcnow().isoformat()}}
                )
                user_id = existing_user["id"]
            else:
                # Create new user
                user_id = str(uuid.uuid4())
                new_user = {
                    "id": user_id,
                    "email": email,
                    "name": name,
                    "picture": picture,
                    "auth_provider": "google",
                    "mobility_streak": 0,
                    "total_workouts": 0,
                    "created_at": datetime.utcnow().isoformat(),
                    "last_login": datetime.utcnow().isoformat()
                }
                await db.users.insert_one(new_user)
            
            token = create_token(user_id, email)
            user = await db.users.find_one({"id": user_id})
            
            return {
                "token": token,
                "user": {
                    "id": user["id"],
                    "email": user["email"],
                    "name": user["name"],
                    "picture": user.get("picture"),
                    "mobility_streak": user.get("mobility_streak", 0),
                    "total_workouts": user.get("total_workouts", 0)
                }
            }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/auth/guest")
async def guest_login():
    """Login as a guest user"""
    try:
        # Generate a unique guest ID
        guest_id = str(uuid.uuid4())
        guest_name = f"Athlete_{guest_id[:6].upper()}"
        guest_email = f"guest_{guest_id[:8]}@dominion.app"
        
        # Create guest user
        new_user = {
            "id": guest_id,
            "email": guest_email,
            "name": guest_name,
            "picture": None,
            "auth_provider": "guest",
            "mobility_streak": 0,
            "total_workouts": 0,
            "created_at": datetime.utcnow().isoformat(),
            "last_login": datetime.utcnow().isoformat()
        }
        await db.users.insert_one(new_user)
        
        token = create_token(guest_id, guest_email)
        
        return {
            "token": token,
            "user": {
                "id": guest_id,
                "email": guest_email,
                "name": guest_name,
                "picture": None,
                "mobility_streak": 0,
                "total_workouts": 0
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/auth/me")
async def get_me(user = Depends(get_current_user)):
    """Get current user profile"""
    return {
        "id": user["id"],
        "email": user["email"],
        "name": user["name"],
        "picture": user.get("picture"),
        "mobility_streak": user.get("mobility_streak", 0),
        "total_workouts": user.get("total_workouts", 0),
        "created_at": user.get("created_at")
    }

# ============== EXERCISE LIBRARY ==============

@app.get("/api/exercises")
async def get_exercises(category: Optional[str] = None, joint: Optional[str] = None):
    """Get all exercises with optional filtering"""
    query = {}
    if category:
        query["category"] = category
    if joint:
        query["target_joints"] = joint
    
    exercises = await db.exercises.find(query).to_list(100)
    return [serialize_doc(e) for e in exercises]

@app.get("/api/exercises/{exercise_id}")
async def get_exercise(exercise_id: str):
    """Get single exercise by ID"""
    exercise = await db.exercises.find_one({"id": exercise_id})
    if not exercise:
        raise HTTPException(status_code=404, detail="Exercise not found")
    return serialize_doc(exercise)

# ============== MOBILITY FLOWS ==============

@app.get("/api/mobility-flows")
async def get_mobility_flows():
    """Get all mobility flows"""
    flows = await db.mobility_flows.find().to_list(50)
    return [serialize_doc(f) for f in flows]

@app.get("/api/mobility-flows/{flow_id}")
async def get_mobility_flow(flow_id: str):
    """Get mobility flow by ID"""
    flow = await db.mobility_flows.find_one({"id": flow_id})
    if not flow:
        raise HTTPException(status_code=404, detail="Mobility flow not found")
    return serialize_doc(flow)

@app.get("/api/mobility-flows/for-workout/{workout_type}")
async def get_mobility_flow_for_workout(workout_type: str):
    """Get recommended mobility flow for a workout type"""
    flow = await db.mobility_flows.find_one({"for_workout_type": workout_type})
    if not flow:
        # Return a default flow
        flow = await db.mobility_flows.find_one({"for_workout_type": "full_body"})
    if not flow:
        raise HTTPException(status_code=404, detail="No mobility flow found")
    return serialize_doc(flow)

# ============== WORKOUTS ==============

@app.get("/api/workouts")
async def get_workouts():
    """Get all workouts"""
    workouts = await db.workouts.find().to_list(50)
    return [serialize_doc(w) for w in workouts]

@app.get("/api/workouts/{workout_id}")
async def get_workout(workout_id: str):
    """Get workout by ID"""
    workout = await db.workouts.find_one({"id": workout_id})
    if not workout:
        raise HTTPException(status_code=404, detail="Workout not found")
    return serialize_doc(workout)

# ============== PROGRAMS ==============

@app.get("/api/programs")
async def get_programs():
    """Get all programs"""
    programs = await db.programs.find().to_list(20)
    return [serialize_doc(p) for p in programs]

@app.get("/api/programs/{program_id}")
async def get_program(program_id: str):
    """Get program by ID"""
    program = await db.programs.find_one({"id": program_id})
    if not program:
        raise HTTPException(status_code=404, detail="Program not found")
    return serialize_doc(program)

# ============== WORKOUT SESSIONS ==============

@app.post("/api/sessions/start")
async def start_session(workout_id: str, user = Depends(get_current_user)):
    """Start a new workout session - mobility must be completed first"""
    workout = await db.workouts.find_one({"id": workout_id})
    if not workout:
        raise HTTPException(status_code=404, detail="Workout not found")
    
    session = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "workout_id": workout_id,
        "mobility_flow_id": workout.get("mobility_flow_id"),
        "mobility_completed": False,
        "workout_completed": False,
        "started_at": datetime.utcnow().isoformat(),
        "exercises_completed": []
    }
    await db.sessions.insert_one(session)
    return session

@app.post("/api/sessions/{session_id}/complete-mobility")
async def complete_mobility(session_id: str, user = Depends(get_current_user)):
    """Mark mobility flow as completed for a session"""
    session = await db.sessions.find_one({"id": session_id, "user_id": user["id"]})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    await db.sessions.update_one(
        {"id": session_id},
        {"$set": {"mobility_completed": True}}
    )
    
    # Update mobility streak
    await db.users.update_one(
        {"id": user["id"]},
        {"$inc": {"mobility_streak": 1}}
    )
    
    return {"message": "Mobility completed! You can now start your workout.", "mobility_completed": True}

@app.post("/api/sessions/{session_id}/complete-workout")
async def complete_workout(session_id: str, user = Depends(get_current_user)):
    """Complete workout session - requires mobility to be done first"""
    session = await db.sessions.find_one({"id": session_id, "user_id": user["id"]})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    if not session.get("mobility_completed"):
        raise HTTPException(status_code=400, detail="Complete your Dominion Prime mobility flow first!")
    
    await db.sessions.update_one(
        {"id": session_id},
        {"$set": {
            "workout_completed": True,
            "completed_at": datetime.utcnow().isoformat()
        }}
    )
    
    # Update user stats
    await db.users.update_one(
        {"id": user["id"]},
        {"$inc": {"total_workouts": 1}}
    )
    
    return {"message": "Workout completed! Great job!", "workout_completed": True}

@app.get("/api/sessions/history")
async def get_session_history(user = Depends(get_current_user)):
    """Get user's workout history"""
    sessions = await db.sessions.find({"user_id": user["id"]}).sort("started_at", -1).to_list(50)
    return [serialize_doc(s) for s in sessions]

# ============== ARCHER AI ASSISTANT ==============

# Store chat sessions in memory (for simplicity)
chat_sessions: Dict[str, LlmChat] = {}

ARCHER_SYSTEM_PROMPT = """You are Archer, an elite fitness and mobility coach for the Dominion app. 
Your expertise is in functional mobility, joint health, and longevity-focused training.

Key principles you embody:
1. MOBILITY FIRST - Always emphasize that mobility is a prerequisite, not an afterthought
2. Joint health and end-range strength are foundations for injury-free performance
3. Focus on longevity - training that keeps people moving well for decades
4. Combine physical therapy wisdom with elite strength training
5. Be encouraging but knowledgeable, like a trusted coach

You can help users with:
- Personalized mobility recommendations based on their target workout
- Form corrections and technique tips
- Understanding the "why" behind mobility drills
- Recovery protocols and breathing techniques
- Program recommendations
- Answering questions about exercises in the library

Keep responses concise but impactful. Use fitness terminology appropriately.
Sign off important advice with empowering phrases like "Move well, live well" or "Dominion starts with discipline."
"""

@app.post("/api/archer/chat")
async def chat_with_archer(message: ChatMessage):
    """Chat with Archer AI assistant - no auth required"""
    try:
        session_id = message.session_id or f"guest_{datetime.utcnow().strftime('%Y%m%d%H%M%S')}"
        
        if session_id not in chat_sessions:
            chat_sessions[session_id] = LlmChat(
                api_key=EMERGENT_LLM_KEY,
                session_id=session_id,
                system_message=ARCHER_SYSTEM_PROMPT
            ).with_model("openai", "gpt-4o-mini")
        
        chat = chat_sessions[session_id]
        user_msg = UserMessage(text=message.message)
        response = await chat.send_message(user_msg)
        
        return {
            "response": response,
            "session_id": session_id
        }
    except Exception as e:
        # Fallback response if AI fails
        return {
            "response": f"I'm here to help with your mobility and training questions. Could you rephrase that? (Error: {str(e)[:50]})",
            "session_id": message.session_id
        }

# ============== SEED DATA ==============

@app.post("/api/seed")
async def seed_database():
    """Seed the database with initial exercises, flows, and workouts"""
    
    # Clear existing data
    await db.exercises.delete_many({})
    await db.mobility_flows.delete_many({})
    await db.workouts.delete_many({})
    await db.programs.delete_many({})
    
    # ===== MOBILITY EXERCISES =====
    mobility_exercises = [
        {
            "id": str(uuid.uuid4()),
            "name": "90/90 Hip Switch",
            "description": "Seated hip rotation drill that improves internal and external rotation of both hips.",
            "category": "mobility",
            "target_joints": ["hip"],
            "muscle_groups": ["hip flexors", "glutes", "adductors"],
            "video_url": None,
            "thumbnail_url": "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400",
            "duration_seconds": 60,
            "difficulty": "beginner"
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Thoracic Spine Rotation",
            "description": "Open book stretch to improve mid-back rotation and reduce shoulder stress.",
            "category": "mobility",
            "target_joints": ["thoracic"],
            "muscle_groups": ["obliques", "lats", "chest"],
            "video_url": None,
            "thumbnail_url": "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400",
            "duration_seconds": 45,
            "difficulty": "beginner"
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Ankle CARs",
            "description": "Controlled Articular Rotations for the ankle. Improves range and joint health.",
            "category": "mobility",
            "target_joints": ["ankle"],
            "muscle_groups": ["calves", "tibialis anterior"],
            "video_url": None,
            "thumbnail_url": "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400",
            "duration_seconds": 30,
            "difficulty": "beginner"
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Shoulder CARs",
            "description": "Full shoulder circles with control. Maintains joint capsule health.",
            "category": "mobility",
            "target_joints": ["shoulder"],
            "muscle_groups": ["rotator cuff", "deltoids", "traps"],
            "video_url": None,
            "thumbnail_url": "https://images.unsplash.com/photo-1434682881908-b43d0467b798?w=400",
            "duration_seconds": 45,
            "difficulty": "beginner"
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Hip PAILs/RAILs",
            "description": "Progressive Angular Isometric Loading - build strength at end ranges of hip flexion.",
            "category": "mobility",
            "target_joints": ["hip"],
            "muscle_groups": ["hip flexors", "hamstrings"],
            "video_url": None,
            "thumbnail_url": "https://images.unsplash.com/photo-1599058917212-d750089bc07e?w=400",
            "duration_seconds": 90,
            "difficulty": "intermediate"
        },
        {
            "id": str(uuid.uuid4()),
            "name": "World's Greatest Stretch",
            "description": "Multi-joint dynamic stretch hitting hips, thoracic spine, and hamstrings.",
            "category": "warmup",
            "target_joints": ["hip", "thoracic", "ankle"],
            "muscle_groups": ["hip flexors", "hamstrings", "quads", "obliques"],
            "video_url": None,
            "thumbnail_url": "https://images.unsplash.com/photo-1518459031867-a89b944bffe4?w=400",
            "duration_seconds": 60,
            "reps": 5,
            "difficulty": "beginner"
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Cat-Cow Flow",
            "description": "Spinal flexion and extension to warm up the entire back.",
            "category": "warmup",
            "target_joints": ["spine", "thoracic"],
            "muscle_groups": ["erectors", "abs", "hip flexors"],
            "video_url": None,
            "thumbnail_url": "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=400",
            "duration_seconds": 45,
            "reps": 10,
            "difficulty": "beginner"
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Deep Squat Hold",
            "description": "Passive squat position to open hips and improve ankle dorsiflexion.",
            "category": "mobility",
            "target_joints": ["hip", "ankle", "knee"],
            "muscle_groups": ["quads", "glutes", "calves"],
            "video_url": None,
            "thumbnail_url": "https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=400",
            "duration_seconds": 60,
            "difficulty": "beginner"
        }
    ]
    
    # ===== STRENGTH EXERCISES =====
    strength_exercises = [
        {
            "id": str(uuid.uuid4()),
            "name": "Goblet Squat",
            "description": "Front-loaded squat variation great for depth and core stability.",
            "category": "strength",
            "target_joints": ["hip", "knee", "ankle"],
            "muscle_groups": ["quads", "glutes", "core"],
            "video_url": None,
            "thumbnail_url": "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400",
            "reps": 12,
            "sets": 3,
            "difficulty": "beginner"
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Romanian Deadlift",
            "description": "Hip hinge movement targeting posterior chain development.",
            "category": "strength",
            "target_joints": ["hip"],
            "muscle_groups": ["hamstrings", "glutes", "erectors"],
            "video_url": None,
            "thumbnail_url": "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400",
            "reps": 10,
            "sets": 3,
            "difficulty": "intermediate"
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Push-Up",
            "description": "Classic upper body push movement for chest, shoulders, and triceps.",
            "category": "strength",
            "target_joints": ["shoulder", "elbow"],
            "muscle_groups": ["chest", "shoulders", "triceps", "core"],
            "video_url": None,
            "thumbnail_url": "https://images.unsplash.com/photo-1598971639058-fab3c3109a00?w=400",
            "reps": 15,
            "sets": 3,
            "difficulty": "beginner"
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Bent Over Row",
            "description": "Horizontal pull for back thickness and posture improvement.",
            "category": "strength",
            "target_joints": ["shoulder", "elbow"],
            "muscle_groups": ["lats", "rhomboids", "biceps", "rear delts"],
            "video_url": None,
            "thumbnail_url": "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=400",
            "reps": 12,
            "sets": 3,
            "difficulty": "intermediate"
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Overhead Press",
            "description": "Vertical push for shoulder development and core stability.",
            "category": "strength",
            "target_joints": ["shoulder"],
            "muscle_groups": ["shoulders", "triceps", "upper chest", "core"],
            "video_url": None,
            "thumbnail_url": "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=400",
            "reps": 10,
            "sets": 3,
            "difficulty": "intermediate"
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Bulgarian Split Squat",
            "description": "Unilateral leg exercise for quad and glute development with balance component.",
            "category": "strength",
            "target_joints": ["hip", "knee", "ankle"],
            "muscle_groups": ["quads", "glutes", "hamstrings"],
            "video_url": None,
            "thumbnail_url": "https://images.unsplash.com/photo-1434608519344-49d77a699e1d?w=400",
            "reps": 10,
            "sets": 3,
            "difficulty": "intermediate"
        }
    ]
    
    # ===== COOLDOWN EXERCISES =====
    cooldown_exercises = [
        {
            "id": str(uuid.uuid4()),
            "name": "Box Breathing",
            "description": "4-4-4-4 breathing pattern for parasympathetic activation and recovery.",
            "category": "cooldown",
            "target_joints": [],
            "muscle_groups": ["diaphragm"],
            "video_url": None,
            "thumbnail_url": "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=400",
            "duration_seconds": 120,
            "difficulty": "beginner"
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Pigeon Pose Hold",
            "description": "Deep hip flexor and glute stretch for post-workout recovery.",
            "category": "cooldown",
            "target_joints": ["hip"],
            "muscle_groups": ["hip flexors", "glutes", "piriformis"],
            "video_url": None,
            "thumbnail_url": "https://images.unsplash.com/photo-1552196563-55cd4e45efb3?w=400",
            "duration_seconds": 90,
            "difficulty": "beginner"
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Child's Pose",
            "description": "Restorative position for back relaxation and breathing.",
            "category": "cooldown",
            "target_joints": ["spine", "hip"],
            "muscle_groups": ["lats", "erectors", "hips"],
            "video_url": None,
            "thumbnail_url": "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400",
            "duration_seconds": 60,
            "difficulty": "beginner"
        }
    ]
    
    all_exercises = mobility_exercises + strength_exercises + cooldown_exercises
    await db.exercises.insert_many(all_exercises)
    
    # ===== MOBILITY FLOWS =====
    mobility_flows = [
        {
            "id": "flow-push",
            "name": "Dominion Prime: Push Day",
            "description": "Prepare your shoulders, thoracic spine, and wrists for pressing movements.",
            "exercises": [
                mobility_exercises[3],  # Shoulder CARs
                mobility_exercises[1],  # Thoracic Rotation
                mobility_exercises[6],  # Cat-Cow
            ],
            "duration_minutes": 8,
            "target_joints": ["shoulder", "thoracic", "wrist"],
            "for_workout_type": "push"
        },
        {
            "id": "flow-pull",
            "name": "Dominion Prime: Pull Day",
            "description": "Open up your lats, thoracic spine, and shoulders for pulling movements.",
            "exercises": [
                mobility_exercises[3],  # Shoulder CARs
                mobility_exercises[1],  # Thoracic Rotation
                mobility_exercises[5],  # World's Greatest Stretch
            ],
            "duration_minutes": 8,
            "target_joints": ["shoulder", "thoracic"],
            "for_workout_type": "pull"
        },
        {
            "id": "flow-legs",
            "name": "Dominion Prime: Leg Day",
            "description": "Unlock your hips, ankles, and prepare for lower body dominance.",
            "exercises": [
                mobility_exercises[0],  # 90/90 Hip Switch
                mobility_exercises[2],  # Ankle CARs
                mobility_exercises[7],  # Deep Squat Hold
                mobility_exercises[4],  # Hip PAILs/RAILs
            ],
            "duration_minutes": 10,
            "target_joints": ["hip", "ankle", "knee"],
            "for_workout_type": "legs"
        },
        {
            "id": "flow-full",
            "name": "Dominion Prime: Full Body",
            "description": "Complete mobility preparation for total body training.",
            "exercises": [
                mobility_exercises[6],  # Cat-Cow
                mobility_exercises[5],  # World's Greatest Stretch
                mobility_exercises[0],  # 90/90 Hip Switch
                mobility_exercises[3],  # Shoulder CARs
            ],
            "duration_minutes": 10,
            "target_joints": ["hip", "thoracic", "shoulder", "ankle"],
            "for_workout_type": "full_body"
        }
    ]
    await db.mobility_flows.insert_many(mobility_flows)
    
    # ===== WORKOUTS =====
    workouts = [
        {
            "id": "workout-push-1",
            "name": "Push Dominance A",
            "description": "Chest and shoulder focused pushing session.",
            "type": "push",
            "exercises": [
                strength_exercises[2],  # Push-Up
                strength_exercises[4],  # Overhead Press
            ],
            "mobility_flow_id": "flow-push",
            "duration_minutes": 45,
            "difficulty": "intermediate"
        },
        {
            "id": "workout-pull-1",
            "name": "Pull Dominance A",
            "description": "Back and bicep focused pulling session.",
            "type": "pull",
            "exercises": [
                strength_exercises[3],  # Bent Over Row
            ],
            "mobility_flow_id": "flow-pull",
            "duration_minutes": 45,
            "difficulty": "intermediate"
        },
        {
            "id": "workout-legs-1",
            "name": "Leg Dominance A",
            "description": "Complete lower body strength and stability.",
            "type": "legs",
            "exercises": [
                strength_exercises[0],  # Goblet Squat
                strength_exercises[1],  # Romanian Deadlift
                strength_exercises[5],  # Bulgarian Split Squat
            ],
            "mobility_flow_id": "flow-legs",
            "duration_minutes": 50,
            "difficulty": "intermediate"
        },
        {
            "id": "workout-full-1",
            "name": "Total Dominion",
            "description": "Full body strength session for complete development.",
            "type": "full_body",
            "exercises": [
                strength_exercises[0],  # Goblet Squat
                strength_exercises[2],  # Push-Up
                strength_exercises[3],  # Bent Over Row
                strength_exercises[4],  # Overhead Press
            ],
            "mobility_flow_id": "flow-full",
            "duration_minutes": 55,
            "difficulty": "intermediate"
        }
    ]
    await db.workouts.insert_many(workouts)
    
    # ===== PROGRAMS =====
    programs = [
        {
            "id": "program-mobility-first",
            "name": "Mobility First Foundation",
            "description": "4-week program focused on building mobility as the foundation of strength.",
            "duration_weeks": 4,
            "workouts_per_week": 4,
            "schedule": {
                "monday": "workout-push-1",
                "tuesday": "workout-legs-1",
                "wednesday": "rest",
                "thursday": "workout-pull-1",
                "friday": "workout-full-1",
                "saturday": "rest",
                "sunday": "rest"
            },
            "difficulty": "intermediate",
            "focus": "hybrid"
        },
        {
            "id": "program-longevity",
            "name": "Longevity Protocol",
            "description": "6-week program emphasizing joint health and sustainable strength.",
            "duration_weeks": 6,
            "workouts_per_week": 3,
            "schedule": {
                "monday": "workout-full-1",
                "tuesday": "rest",
                "wednesday": "workout-legs-1",
                "thursday": "rest",
                "friday": "workout-full-1",
                "saturday": "rest",
                "sunday": "rest"
            },
            "difficulty": "beginner",
            "focus": "mobility"
        }
    ]
    await db.programs.insert_many(programs)
    
    return {
        "message": "Database seeded successfully!",
        "counts": {
            "exercises": len(all_exercises),
            "mobility_flows": len(mobility_flows),
            "workouts": len(workouts),
            "programs": len(programs)
        }
    }

# ============== HEALTH CHECK ==============

@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "app": "Dominion", "version": "1.0.0"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
