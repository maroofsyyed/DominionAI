# Dominion - Mobility-First Fitness App

## Product Overview
Dominion is a premium fitness and mobility web application that treats mobility as a prerequisite, not an afterthought. Currently in waitlist/pre-launch phase.

## Core Features

### 1. Landing Page
- Dark mode, minimalist design with Electric Cobalt (#0066FF) accent
- Hero section with "Join the Waitlist" CTA
- Phone mockup showing Dominion Prime mobility flow
- Features section highlighting Mobility-First Engine, Archer AI, Progress Tracking
- Glassmorphism effects and smooth animations

### 2. Waitlist System (MongoDB + Google Form Connected)
- **Join Waitlist** with email and optional name
- **Dual Storage**: MongoDB for app data + Google Form for backup/notifications
- Position tracking (shows your # on the waitlist)
- Duplicate email detection
- Count displayed in header and hero
- API: `POST /api/waitlist`, `GET /api/waitlist/count`, `GET /api/waitlist/check/{email}`
- Google Form: https://docs.google.com/forms/d/e/1FAIpQLSd_A2EldfESh478qSN8xM5SnIVarUwHoFvIPawFAt2ZMB3X1g/viewform

### 3. Mobility-First Engine
- **Logic Gate**: Users cannot start workouts until completing the Dominion Prime mobility session
- **Dynamic Flows**: Pre-workout mobility routines tailored to workout type (Push, Pull, Legs, Full Body)
- **Categories**: Warm-up, Active Mobility, Strength, Cool-down exercises

### 4. Exercise Library
- 17+ exercises across categories
- Filterable by category and target joint (Ankle, Hip, Thoracic Spine, Shoulder)
- Includes duration, reps/sets, difficulty level
- Thumbnail images for each exercise

### 5. Programs
- "Mobility First Foundation" - 4-week hybrid program
- "Longevity Protocol" - 6-week mobility-focused program
- Weekly schedule with designated workout days

### 6. Archer AI Assistant
- AI-powered mobility and fitness coach
- Built with OpenAI GPT-4o-mini via Emergent LLM integration
- Answers questions about form, recovery, mobility drills, programming
- Maintains conversation history per session

### 7. Workout Player
- Guided exercise flow with progress tracking
- Timer for duration-based exercises
- Video placeholder components (ready for 4K vertical videos)
- Completion tracking for mobility and strength phases

### 8. Dashboard
- Today's mobility and workout plan
- Mobility streak tracking
- Quick stats (workouts completed, streak, weekly progress)
- Direct access to Archer AI

## Technical Stack

### Frontend
- React 18 with Tailwind CSS
- Framer Motion for animations
- @react-oauth/google for authentication
- Lucide React for icons
- PWA-ready with manifest.json

### Backend
- FastAPI (Python)
- MongoDB with Motor (async driver)
- JWT authentication with python-jose
- Emergent Integrations for AI (OpenAI)

### Design System
- **Primary Dark**: #121212
- **Darker**: #0a0a0a
- **Card Background**: #1a1a1a
- **Accent (Electric Cobalt)**: #0066FF
- **Success**: #00C853
- **Font**: Inter

## API Endpoints

### Auth
- `POST /api/waitlist` - Join waitlist with email
- `GET /api/waitlist/count` - Get total waitlist count  
- `GET /api/waitlist/check/{email}` - Check if email is on waitlist

### Exercises
- `GET /api/exercises` - List all exercises (filterable)
- `GET /api/exercises/{id}` - Get single exercise

### Mobility Flows
- `GET /api/mobility-flows` - List all flows
- `GET /api/mobility-flows/{id}` - Get flow by ID
- `GET /api/mobility-flows/for-workout/{type}` - Get flow for workout type

### Workouts
- `GET /api/workouts` - List all workouts
- `GET /api/workouts/{id}` - Get workout by ID

### Programs
- `GET /api/programs` - List all programs
- `GET /api/programs/{id}` - Get program by ID

### Sessions
- `POST /api/sessions/start` - Start workout session
- `POST /api/sessions/{id}/complete-mobility` - Complete mobility phase
- `POST /api/sessions/{id}/complete-workout` - Complete workout phase
- `GET /api/sessions/history` - Get user's workout history

### AI
- `POST /api/archer/chat` - Chat with Archer AI assistant

### Utility
- `GET /api/health` - Health check
- `POST /api/seed` - Seed database with initial data

## Navigation
- Mobile-first bottom navigation (Home, Programs, Library, Profile)
- Responsive design: 1-column mobile, dashboard on desktop

## Future Enhancements
- Video integration for exercise demonstrations
- Apple Watch integration
- Social features and leaderboards
- Progress photos
- Custom exercise creation
