import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home, Dumbbell, Library, User, Play, Check,
  ChevronRight, Send, X, Zap, Target, Shield, ArrowRight,
  Calendar, Trophy, Star, MessageCircle, LogOut, Activity, Heart, Flame
} from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

// API Instance
const api = axios.create({
  baseURL: BACKEND_URL,
  headers: { 'Content-Type': 'application/json' }
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('dominion_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ============== COMPONENTS ==============

// Bottom Navigation
const BottomNav = ({ activeTab, setActiveTab }) => {
  const navItems = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'programs', icon: Dumbbell, label: 'Programs' },
    { id: 'library', icon: Library, label: 'Library' },
    { id: 'profile', icon: User, label: 'Profile' }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 glass border-t border-white/10 z-50 pb-safe">
      <div className="flex justify-around items-center h-16 max-w-lg mx-auto">
        {navItems.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            data-testid={`nav-${id}`}
            className={`nav-item ${activeTab === id ? 'active' : ''}`}
          >
            <Icon size={22} strokeWidth={activeTab === id ? 2.5 : 2} />
            <span className="text-xs mt-1">{label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};

// Hero Section for Landing
const HeroSection = ({ onGetStarted }) => (
  <section className="min-h-screen relative overflow-hidden flex items-center">
    {/* Background Effects */}
    <div className="absolute inset-0 bg-gradient-to-b from-dominion-cobalt/10 via-transparent to-transparent" />
    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-dominion-cobalt/20 rounded-full blur-3xl" />
    <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-dominion-success/10 rounded-full blur-3xl" />
    
    <div className="container mx-auto px-6 py-20 relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="max-w-4xl mx-auto text-center"
      >
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-light mb-8"
        >
          <Zap className="w-4 h-4 text-dominion-cobalt" />
          <span className="text-sm text-gray-300">Mobility-First Fitness</span>
        </motion.div>

        {/* Main Title */}
        <h1 className="hero-title text-5xl md:text-7xl font-black mb-6 leading-tight">
          Your{' '}
          <span className="gradient-text">personal</span>
          <br />
          mobility coach.
        </h1>

        {/* Subtitle */}
        <p className="text-lg md:text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
          Where physical therapy meets elite strength training. Build longevity-focused fitness with mobility as your foundation.
        </p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <button
            onClick={onGetStarted}
            data-testid="get-started-btn"
            className="btn-primary text-lg px-8 py-4 flex items-center justify-center gap-2 glow-cobalt"
          >
            Start Your Transformation
            <ArrowRight className="w-5 h-5" />
          </button>
          <button className="btn-secondary text-lg px-8 py-4">
            Explore Programs
          </button>
        </motion.div>

        {/* Feature Pills */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="flex flex-wrap justify-center gap-4 mt-12"
        >
          {[
            { icon: Target, text: 'End-Range Strength' },
            { icon: Shield, text: 'Joint Health' },
            { icon: Activity, text: 'AI-Powered' }
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10">
              <Icon className="w-4 h-4 text-dominion-cobalt" />
              <span className="text-sm text-gray-300">{text}</span>
            </div>
          ))}
        </motion.div>
      </motion.div>
    </div>

    {/* Scroll Indicator */}
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1.2 }}
      className="absolute bottom-24 left-1/2 -translate-x-1/2"
    >
      <div className="w-6 h-10 rounded-full border-2 border-white/20 flex justify-center pt-2">
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="w-1.5 h-1.5 bg-dominion-cobalt rounded-full"
        />
      </div>
    </motion.div>
  </section>
);

// Features Section
const FeaturesSection = () => (
  <section className="py-20 px-6">
    <div className="max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mb-16"
      >
        <h2 className="text-4xl md:text-5xl font-bold mb-4">
          The <span className="gradient-text">Dominion</span> Difference
        </h2>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
          Mobility is not an afterthought. It is the prerequisite.
        </p>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-6">
        {[
          {
            icon: Zap,
            title: 'Mobility-First Engine',
            desc: 'Every workout begins with a tailored Dominion Prime mobility flow. No shortcuts.',
            color: 'from-blue-500 to-cyan-500'
          },
          {
            icon: MessageCircle,
            title: 'Meet Archer',
            desc: 'Your AI coach who knows mobility. Ask anything about form, recovery, or programming.',
            color: 'from-purple-500 to-pink-500'
          },
          {
            icon: Trophy,
            title: 'Mobility Streaks',
            desc: 'Build the habit. Track your consistency. Watch your body transform.',
            color: 'from-orange-500 to-yellow-500'
          }
        ].map((feature, i) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="card p-8 group cursor-pointer"
          >
            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
              <feature.icon className="w-7 h-7 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
            <p className="text-gray-400 leading-relaxed">{feature.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

// Google Login Button
const GoogleLoginButton = ({ onSuccess, onError }) => {
  const login = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const response = await api.post('/api/auth/google', {
          access_token: tokenResponse.access_token
        });
        onSuccess(response.data);
      } catch (error) {
        onError(error);
      }
    },
    onError: (error) => onError(error)
  });

  return (
    <button
      onClick={() => login()}
      data-testid="google-login-btn"
      className="w-full flex items-center justify-center gap-3 bg-white text-gray-900 font-semibold py-4 px-6 rounded-xl hover:bg-gray-100 transition-all"
    >
      <svg className="w-5 h-5" viewBox="0 0 24 24">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
      </svg>
      Continue with Google
    </button>
  );
};

// Auth Modal
const AuthModal = ({ isOpen, onClose, onSuccess }) => {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGuestLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.post('/api/auth/guest');
      localStorage.setItem('dominion_token', response.data.token);
      localStorage.setItem('dominion_user', JSON.stringify(response.data.user));
      onSuccess(response.data.user);
      onClose();
    } catch (err) {
      setError('Failed to create guest account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="card p-8 max-w-md w-full"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Welcome to Dominion</h2>
            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>

          <p className="text-gray-400 mb-8">
            Sign in to track your mobility streaks and unlock personalized training.
          </p>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          <GoogleLoginButton
            onSuccess={(data) => {
              localStorage.setItem('dominion_token', data.token);
              localStorage.setItem('dominion_user', JSON.stringify(data.user));
              onSuccess(data.user);
              onClose();
            }}
            onError={(err) => setError('Google sign in failed. Try Guest Login instead.')}
          />

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-dominion-card text-gray-500">or</span>
            </div>
          </div>

          <button
            onClick={handleGuestLogin}
            disabled={loading}
            data-testid="guest-login-btn"
            className="w-full flex items-center justify-center gap-3 bg-dominion-cobalt text-white font-semibold py-4 px-6 rounded-xl hover:bg-dominion-cobalt-light transition-all disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <User className="w-5 h-5" />
                Continue as Guest
              </>
            )}
          </button>

          <p className="text-center text-gray-500 text-sm mt-6">
            Guest accounts are temporary. Sign in with Google to save your progress.
          </p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// Dashboard Home
const DashboardHome = ({ user, workouts, mobilityFlows, onStartWorkout, onOpenArcher }) => {
  const todayWorkout = workouts[0];
  const todayMobility = mobilityFlows.find(f => f.id === todayWorkout?.mobility_flow_id) || mobilityFlows[0];

  return (
    <div className="pb-24 px-4 pt-6 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <p className="text-gray-400 text-sm">Good morning</p>
          <h1 className="text-2xl font-bold">{user?.name?.split(' ')[0] || 'Athlete'}</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="streak-badge">
            <Flame className="w-4 h-4" />
            {user?.mobility_streak || 0} day streak
          </div>
        </div>
      </div>

      {/* Today's Plan */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-4">Today&apos;s Plan</h2>
        
        {/* Mobility Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-5 mb-4"
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-dominion-cobalt to-cyan-500 flex items-center justify-center">
              <Activity className="w-7 h-7 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-dominion-cobalt font-semibold uppercase tracking-wider">Step 1 • Required</p>
              <h3 className="font-bold text-lg">{todayMobility?.name || 'Dominion Prime'}</h3>
              <p className="text-gray-400 text-sm">{todayMobility?.duration_minutes || 8} min mobility flow</p>
            </div>
            <button
              onClick={() => onStartWorkout(todayWorkout, todayMobility, 'mobility')}
              data-testid="start-mobility-btn"
              className="w-12 h-12 rounded-full bg-dominion-cobalt flex items-center justify-center hover:bg-dominion-cobalt-light transition-colors"
            >
              <Play className="w-5 h-5 text-white ml-0.5" />
            </button>
          </div>
        </motion.div>

        {/* Workout Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card p-5 workout-card"
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <Dumbbell className="w-7 h-7 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Step 2 • After Mobility</p>
              <h3 className="font-bold text-lg">{todayWorkout?.name || 'Total Dominion'}</h3>
              <p className="text-gray-400 text-sm">{todayWorkout?.duration_minutes || 45} min • {todayWorkout?.exercises?.length || 4} exercises</p>
            </div>
            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
              <div className="text-gray-500 text-xs text-center">After<br/>Prime</div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Archer AI Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        onClick={onOpenArcher}
        className="card p-5 cursor-pointer group"
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center group-hover:scale-110 transition-transform">
            <MessageCircle className="w-7 h-7 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-lg">Ask Archer</h3>
            <p className="text-gray-400 text-sm">Your AI mobility coach is ready</p>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-500 group-hover:text-white transition-colors" />
        </div>
      </motion.div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4 mt-8">
        {[
          { label: 'Workouts', value: user?.total_workouts || 0, icon: Dumbbell },
          { label: 'Streak', value: user?.mobility_streak || 0, icon: Flame },
          { label: 'This Week', value: '3/5', icon: Calendar }
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="card p-4 text-center">
            <Icon className="w-5 h-5 mx-auto mb-2 text-gray-400" />
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs text-gray-500">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

// Programs Tab
const ProgramsTab = ({ programs, onSelectProgram }) => (
  <div className="pb-24 px-4 pt-6 max-w-lg mx-auto">
    <h1 className="text-2xl font-bold mb-6">Programs</h1>

    <div className="space-y-4">
      {programs.map((program, i) => (
        <motion.div
          key={program.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          onClick={() => onSelectProgram(program)}
          className="card p-5 cursor-pointer group"
        >
          <div className="flex items-start justify-between mb-3">
            <div>
              <span className={`text-xs font-semibold uppercase tracking-wider ${
                program.focus === 'mobility' ? 'text-emerald-400' : 'text-dominion-cobalt'
              }`}>
                {program.focus} Focus
              </span>
              <h3 className="font-bold text-lg mt-1">{program.name}</h3>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-500 group-hover:text-white transition-colors" />
          </div>
          <p className="text-gray-400 text-sm mb-4">{program.description}</p>
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {program.duration_weeks} weeks
            </span>
            <span className="flex items-center gap-1">
              <Dumbbell className="w-4 h-4" />
              {program.workouts_per_week}x/week
            </span>
            <span className="px-2 py-0.5 rounded bg-white/5 text-xs capitalize">
              {program.difficulty}
            </span>
          </div>
        </motion.div>
      ))}
    </div>
  </div>
);

// Library Tab
const LibraryTab = ({ exercises }) => {
  const [filter, setFilter] = useState('all');
  const [jointFilter, setJointFilter] = useState('all');

  const categories = ['all', 'warmup', 'mobility', 'strength', 'cooldown'];
  const joints = ['all', 'hip', 'shoulder', 'thoracic', 'ankle', 'spine'];

  const filteredExercises = exercises.filter(ex => {
    const categoryMatch = filter === 'all' || ex.category === filter;
    const jointMatch = jointFilter === 'all' || ex.target_joints?.includes(jointFilter);
    return categoryMatch && jointMatch;
  });

  return (
    <div className="pb-24 px-4 pt-6 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-6">Exercise Library</h1>

      {/* Category Filter */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2 -mx-4 px-4">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              filter === cat
                ? 'bg-dominion-cobalt text-white'
                : 'bg-white/5 text-gray-400 hover:bg-white/10'
            }`}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      {/* Joint Filter */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2 -mx-4 px-4">
        {joints.map(joint => (
          <button
            key={joint}
            onClick={() => setJointFilter(joint)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
              jointFilter === joint
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-white/5 text-gray-500 border border-transparent hover:border-white/10'
            }`}
          >
            {joint.charAt(0).toUpperCase() + joint.slice(1)}
          </button>
        ))}
      </div>

      {/* Exercise List */}
      <div className="space-y-3">
        {filteredExercises.map((exercise, i) => (
          <motion.div
            key={exercise.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="card p-4 flex items-center gap-4"
          >
            <div className="w-16 h-16 rounded-xl bg-white/5 overflow-hidden flex-shrink-0">
              {exercise.thumbnail_url ? (
                <img
                  src={exercise.thumbnail_url}
                  alt={exercise.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Dumbbell className="w-6 h-6 text-gray-600" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold truncate">{exercise.name}</h3>
              <p className="text-gray-400 text-sm truncate">{exercise.description}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className={`text-xs px-2 py-0.5 rounded ${
                  exercise.category === 'mobility' ? 'bg-emerald-500/20 text-emerald-400' :
                  exercise.category === 'strength' ? 'bg-purple-500/20 text-purple-400' :
                  exercise.category === 'warmup' ? 'bg-orange-500/20 text-orange-400' :
                  'bg-blue-500/20 text-blue-400'
                }`}>
                  {exercise.category}
                </span>
                {exercise.target_joints?.[0] && (
                  <span className="text-xs text-gray-500">
                    {exercise.target_joints[0]}
                  </span>
                )}
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-500 flex-shrink-0" />
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// Profile Tab
const ProfileTab = ({ user, onLogout }) => (
  <div className="pb-24 px-4 pt-6 max-w-lg mx-auto">
    {/* Profile Header */}
    <div className="card p-6 mb-6">
      <div className="flex items-center gap-4">
        {user?.picture ? (
          <img src={user.picture} alt="" className="w-16 h-16 rounded-full" />
        ) : (
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-dominion-cobalt to-purple-500 flex items-center justify-center text-2xl font-bold">
            {user?.name?.charAt(0) || 'U'}
          </div>
        )}
        <div>
          <h1 className="text-xl font-bold">{user?.name}</h1>
          <p className="text-gray-400 text-sm">{user?.email}</p>
        </div>
      </div>
    </div>

    {/* Stats */}
    <div className="grid grid-cols-2 gap-4 mb-6">
      <div className="card p-5 text-center">
        <Flame className="w-8 h-8 mx-auto mb-2 text-orange-400" />
        <p className="text-3xl font-bold">{user?.mobility_streak || 0}</p>
        <p className="text-sm text-gray-400">Day Streak</p>
      </div>
      <div className="card p-5 text-center">
        <Trophy className="w-8 h-8 mx-auto mb-2 text-yellow-400" />
        <p className="text-3xl font-bold">{user?.total_workouts || 0}</p>
        <p className="text-sm text-gray-400">Workouts</p>
      </div>
    </div>

    {/* Menu Items */}
    <div className="space-y-2">
      {[
        { icon: Heart, label: 'Saved Exercises' },
        { icon: Calendar, label: 'Workout History' },
        { icon: Star, label: 'Achievements' },
        { icon: Activity, label: 'Progress Photos' }
      ].map(({ icon: Icon, label }) => (
        <button
          key={label}
          className="card w-full p-4 flex items-center gap-4 hover:border-dominion-cobalt/30 transition-colors"
        >
          <Icon className="w-5 h-5 text-gray-400" />
          <span className="flex-1 text-left">{label}</span>
          <ChevronRight className="w-5 h-5 text-gray-500" />
        </button>
      ))}
    </div>

    {/* Logout */}
    <button
      onClick={onLogout}
      data-testid="logout-btn"
      className="w-full mt-6 py-4 flex items-center justify-center gap-2 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
    >
      <LogOut className="w-5 h-5" />
      Sign Out
    </button>
  </div>
);

// Archer Chat Modal
const ArcherChat = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hey there! I'm Archer, your mobility and fitness coach. Ask me anything about joint health, mobility drills, or workout programming. What would you like to work on today?"
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const response = await api.post('/api/archer/chat', {
        message: userMessage,
        session_id: sessionId
      });
      
      setSessionId(response.data.session_id);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: response.data.response
      }]);
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "I'm having trouble connecting right now. Try again in a moment. Move well, live well!"
      }]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-dominion-darker z-50 flex flex-col"
    >
      {/* Header */}
      <div className="glass border-b border-white/10 px-4 py-4 flex items-center gap-4">
        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg">
          <X className="w-5 h-5" />
        </button>
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
          <MessageCircle className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="font-bold">Archer</h2>
          <p className="text-xs text-gray-400">Your mobility coach</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`chat-bubble ${msg.role}`}
          >
            {msg.content}
          </div>
        ))}
        {loading && (
          <div className="chat-bubble assistant">
            <div className="flex gap-1">
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="glass border-t border-white/10 p-4 pb-safe">
        <div className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Ask Archer anything..."
            className="flex-1"
            data-testid="archer-input"
          />
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            data-testid="archer-send"
            className="w-12 h-12 rounded-xl bg-dominion-cobalt flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:bg-dominion-cobalt-light transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

// Workout Player
const WorkoutPlayer = ({ workout, mobilityFlow, phase, onComplete, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timer, setTimer] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const exercises = phase === 'mobility' ? mobilityFlow?.exercises : workout?.exercises;
  const currentExercise = exercises?.[currentIndex];
  const totalExercises = exercises?.length || 0;

  useEffect(() => {
    let interval;
    if (isPlaying && currentExercise?.duration_seconds) {
      interval = setInterval(() => {
        setTimer(prev => {
          if (prev >= currentExercise.duration_seconds) {
            // Auto advance
            if (currentIndex < totalExercises - 1) {
              setCurrentIndex(prev => prev + 1);
              return 0;
            } else {
              setIsPlaying(false);
              return prev;
            }
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentExercise, currentIndex, totalExercises]);

  const handleNext = () => {
    if (currentIndex < totalExercises - 1) {
      setCurrentIndex(prev => prev + 1);
      setTimer(0);
    }
  };

  const handleComplete = () => {
    onComplete(phase);
  };

  const progress = ((currentIndex + 1) / totalExercises) * 100;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-dominion-darker z-50 flex flex-col"
    >
      {/* Header */}
      <div className="px-4 py-4 flex items-center justify-between">
        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg">
          <X className="w-5 h-5" />
        </button>
        <div className="text-center">
          <p className="text-xs text-dominion-cobalt font-semibold uppercase">
            {phase === 'mobility' ? 'Dominion Prime' : 'Workout'}
          </p>
          <p className="text-sm text-gray-400">
            {currentIndex + 1} of {totalExercises}
          </p>
        </div>
        <div className="w-10" />
      </div>

      {/* Progress Bar */}
      <div className="h-1 bg-white/10 mx-4 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className="h-full bg-gradient-to-r from-dominion-cobalt to-emerald-500"
        />
      </div>

      {/* Exercise Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        {/* Video Placeholder */}
        <div className="w-full max-w-md aspect-[9/16] rounded-3xl bg-white/5 mb-8 overflow-hidden relative">
          {currentExercise?.thumbnail_url ? (
            <img
              src={currentExercise.thumbnail_url}
              alt={currentExercise.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Play className="w-16 h-16 text-gray-600" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          
          {/* Timer Overlay */}
          {currentExercise?.duration_seconds && (
            <div className="absolute bottom-4 left-4 right-4">
              <div className="flex justify-between text-sm mb-2">
                <span>{Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')}</span>
                <span>{Math.floor(currentExercise.duration_seconds / 60)}:{(currentExercise.duration_seconds % 60).toString().padStart(2, '0')}</span>
              </div>
              <div className="h-1 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-dominion-cobalt transition-all"
                  style={{ width: `${(timer / currentExercise.duration_seconds) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Exercise Info */}
        <h2 className="text-2xl font-bold text-center mb-2">{currentExercise?.name}</h2>
        <p className="text-gray-400 text-center max-w-sm mb-4">{currentExercise?.description}</p>
        
        {currentExercise?.reps && (
          <p className="text-dominion-cobalt font-semibold">
            {currentExercise.sets} sets × {currentExercise.reps} reps
          </p>
        )}
      </div>

      {/* Controls */}
      <div className="glass border-t border-white/10 p-6 pb-safe">
        <div className="flex gap-4 max-w-md mx-auto">
          {currentExercise?.duration_seconds && (
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center"
            >
              {isPlaying ? (
                <div className="flex gap-1">
                  <div className="w-1.5 h-6 bg-white rounded" />
                  <div className="w-1.5 h-6 bg-white rounded" />
                </div>
              ) : (
                <Play className="w-6 h-6 ml-1" />
              )}
            </button>
          )}
          
          {currentIndex < totalExercises - 1 ? (
            <button
              onClick={handleNext}
              className="flex-1 btn-primary flex items-center justify-center gap-2"
            >
              Next Exercise
              <ChevronRight className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={handleComplete}
              data-testid="complete-workout-btn"
              className="flex-1 btn-primary bg-gradient-to-r from-emerald-500 to-teal-500 flex items-center justify-center gap-2"
            >
              <Check className="w-5 h-5" />
              Complete {phase === 'mobility' ? 'Mobility' : 'Workout'}
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// ============== MAIN APP ==============

function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('home');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showArcher, setShowArcher] = useState(false);
  const [showWorkoutPlayer, setShowWorkoutPlayer] = useState(false);
  const [currentWorkout, setCurrentWorkout] = useState(null);
  const [currentMobilityFlow, setCurrentMobilityFlow] = useState(null);
  const [workoutPhase, setWorkoutPhase] = useState('mobility');
  
  // Data
  const [exercises, setExercises] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [mobilityFlows, setMobilityFlows] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load user from localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('dominion_user');
    const savedToken = localStorage.getItem('dominion_token');
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // Seed and load data
  const loadData = useCallback(async () => {
    try {
      // Seed database first
      await api.post('/api/seed').catch(() => {});
      
      // Load all data
      const [exercisesRes, workoutsRes, flowsRes, programsRes] = await Promise.all([
        api.get('/api/exercises'),
        api.get('/api/workouts'),
        api.get('/api/mobility-flows'),
        api.get('/api/programs')
      ]);
      
      setExercises(exercisesRes.data);
      setWorkouts(workoutsRes.data);
      setMobilityFlows(flowsRes.data);
      setPrograms(programsRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Refresh user data
  const refreshUser = useCallback(async () => {
    try {
      const response = await api.get('/api/auth/me');
      setUser(response.data);
      localStorage.setItem('dominion_user', JSON.stringify(response.data));
    } catch (error) {
      console.error('Error refreshing user:', error);
    }
  }, []);

  // Handle workout start
  const handleStartWorkout = (workout, mobilityFlow, phase = 'mobility') => {
    setCurrentWorkout(workout);
    setCurrentMobilityFlow(mobilityFlow);
    setWorkoutPhase(phase);
    setShowWorkoutPlayer(true);
  };

  // Handle workout completion
  const handleWorkoutComplete = async (phase) => {
    if (phase === 'mobility') {
      // Show workout phase
      setWorkoutPhase('workout');
      await refreshUser();
    } else {
      // Workout complete
      setShowWorkoutPlayer(false);
      await refreshUser();
    }
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('dominion_token');
    localStorage.removeItem('dominion_user');
    setUser(null);
    setActiveTab('home');
  };

  // Landing page for non-authenticated users
  if (!user) {
    return (
      <div className="min-h-screen bg-dominion-darker">
        <HeroSection onGetStarted={() => setShowAuthModal(true)} />
        <FeaturesSection />
        
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          onSuccess={(userData) => setUser(userData)}
        />
      </div>
    );
  }

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-dominion-darker flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-dominion-cobalt border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading Dominion...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dominion-darker">
      {/* Main Content */}
      <AnimatePresence mode="wait">
        {activeTab === 'home' && (
          <motion.div
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <DashboardHome
              user={user}
              workouts={workouts}
              mobilityFlows={mobilityFlows}
              onStartWorkout={handleStartWorkout}
              onOpenArcher={() => setShowArcher(true)}
            />
          </motion.div>
        )}
        
        {activeTab === 'programs' && (
          <motion.div
            key="programs"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <ProgramsTab programs={programs} onSelectProgram={() => {}} />
          </motion.div>
        )}
        
        {activeTab === 'library' && (
          <motion.div
            key="library"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <LibraryTab exercises={exercises} />
          </motion.div>
        )}
        
        {activeTab === 'profile' && (
          <motion.div
            key="profile"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <ProfileTab user={user} onLogout={handleLogout} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Navigation */}
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Archer Chat */}
      <AnimatePresence>
        {showArcher && (
          <ArcherChat isOpen={showArcher} onClose={() => setShowArcher(false)} />
        )}
      </AnimatePresence>

      {/* Workout Player */}
      <AnimatePresence>
        {showWorkoutPlayer && (
          <WorkoutPlayer
            workout={currentWorkout}
            mobilityFlow={currentMobilityFlow}
            phase={workoutPhase}
            onComplete={handleWorkoutComplete}
            onClose={() => setShowWorkoutPlayer(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
