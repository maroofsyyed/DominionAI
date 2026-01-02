import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home, Dumbbell, Library, User, Play, Check, ChevronRight, Send, X, 
  Zap, Target, Shield, ArrowRight, Calendar, Trophy, Star, MessageCircle, 
  Activity, Heart, Flame, Menu, Download, Instagram, Apple,
  Timer, RotateCcw, TrendingUp, Users, Award, Watch, Calculator, Sparkles,
  Mail, CheckCircle, Loader2
} from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

// API Instance
const api = axios.create({
  baseURL: BACKEND_URL,
  headers: { 'Content-Type': 'application/json' }
});

// ============== HEADER COMPONENT ==============
const Header = ({ onJoinWaitlist, waitlistCount, isScrolled }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled ? 'bg-black/90 backdrop-blur-xl border-b border-white/10' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-dominion-cobalt to-cyan-500 flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold">Dominion</span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-gray-400 hover:text-white transition-colors">Features</a>
            <a href="#programs" className="text-gray-400 hover:text-white transition-colors">Programs</a>
            <a href="#library" className="text-gray-400 hover:text-white transition-colors">Library</a>
            <a href="#archer" className="text-gray-400 hover:text-white transition-colors">Archer AI</a>
          </nav>

          {/* Waitlist Button */}
          <div className="hidden md:flex items-center gap-4">
            {waitlistCount > 0 && (
              <span className="text-sm text-gray-400">
                <span className="text-dominion-cobalt font-semibold">{waitlistCount.toLocaleString()}</span> on waitlist
              </span>
            )}
            <button 
              onClick={onJoinWaitlist}
              className="btn-primary py-2.5 px-5 text-sm"
            >
              Join Waitlist
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-gray-400 hover:text-white"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-black/95 backdrop-blur-xl border-b border-white/10"
          >
            <div className="px-4 py-4 space-y-4">
              <a href="#features" className="block text-gray-400 hover:text-white py-2">Features</a>
              <a href="#programs" className="block text-gray-400 hover:text-white py-2">Programs</a>
              <a href="#library" className="block text-gray-400 hover:text-white py-2">Library</a>
              <a href="#archer" className="block text-gray-400 hover:text-white py-2">Archer AI</a>
              <button onClick={onJoinWaitlist} className="btn-primary w-full py-3 mt-4">
                Join Waitlist
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

// ============== HERO SECTION ==============
const HeroSection = ({ onJoinWaitlist, waitlistCount }) => (
  <section className="min-h-screen relative overflow-hidden flex items-center pt-20">
    {/* Background */}
    <div className="absolute inset-0">
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-dominion-cobalt/20 rounded-full blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-purple-500/15 rounded-full blur-[100px]" />
    </div>

    <div className="container mx-auto px-4 sm:px-6 relative z-10">
      <div className="grid lg:grid-cols-2 gap-12 items-center">
        {/* Left Content */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-gray-400 text-lg mb-4"
          >
            Your
          </motion.p>
          
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black leading-tight mb-6">
            <span className="gradient-text">personal</span>
            <br />
            mobility coach.
          </h1>

          <p className="text-lg text-gray-400 mb-8 max-w-lg">
            Where physical therapy meets elite strength training. Build longevity-focused 
            fitness with mobility as your foundation. No shortcuts. No compromises.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <button
              onClick={onJoinWaitlist}
              data-testid="hero-cta"
              className="btn-primary text-lg px-8 py-4 flex items-center justify-center gap-2"
            >
              <Mail className="w-5 h-5" />
              Join the Waitlist
            </button>
          </div>
          
          {waitlistCount > 0 && (
            <p className="text-gray-500 text-sm flex items-center gap-2">
              <Users className="w-4 h-4" />
              Join <span className="text-dominion-cobalt font-semibold">{waitlistCount.toLocaleString()}</span> others waiting for early access
            </p>
          )}
        </motion.div>

        {/* Right - Phone Mockup */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="relative hidden lg:block"
        >
          <div className="relative mx-auto w-[300px]">
            {/* Phone Frame */}
            <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-[3rem] p-3 shadow-2xl">
              <div className="bg-dominion-darker rounded-[2.5rem] overflow-hidden aspect-[9/19]">
                <div className="p-6 h-full flex flex-col">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-dominion-cobalt to-cyan-500 flex items-center justify-center">
                      <Activity className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="font-bold">Dominion Prime</h3>
                    <p className="text-xs text-gray-400">Today&apos;s Mobility Flow</p>
                  </div>
                  <div className="space-y-3 flex-1">
                    {['Hip CARs', 'Thoracic Rotation', 'Shoulder Flow'].map((ex, i) => (
                      <div key={ex} className="bg-white/5 rounded-xl p-3 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-dominion-cobalt/20 flex items-center justify-center text-xs text-dominion-cobalt">
                          {i + 1}
                        </div>
                        <span className="text-sm">{ex}</span>
                      </div>
                    ))}
                  </div>
                  <button className="w-full bg-dominion-cobalt rounded-xl py-3 text-sm font-semibold mt-4">
                    Start Flow
                  </button>
                </div>
              </div>
            </div>
            {/* Glow Effect */}
            <div className="absolute inset-0 bg-dominion-cobalt/20 blur-3xl -z-10 scale-110" />
          </div>
        </motion.div>
      </div>
    </div>
  </section>
);

// ============== FEATURES SECTION ==============
const FeaturesSection = () => {
  const features = [
    {
      icon: Zap,
      badge: 'Mobility-First Engine',
      title: 'Your on-demand mobility coach.',
      description: 'Get personalized mobility flows before every workout. No templates. No guesswork. Just the right preparation for peak performance.',
      gradient: 'from-blue-500 to-cyan-500',
      prompts: [
        '"Start my pre-workout hip flow"',
        '"My shoulders feel tight today"',
        '"Give me a 5-min thoracic warmup"'
      ]
    },
    {
      icon: MessageCircle,
      badge: 'Ask Archer',
      title: 'It listens. It learns. You move.',
      description: 'Your AI mobility coach who understands joint health, end-range strength, and longevity-focused training.',
      gradient: 'from-purple-500 to-pink-500',
      prompts: [
        '"How do I improve my squat depth?"',
        '"Explain hip PAILs and RAILs"',
        '"My ankle mobility is limiting me"'
      ]
    },
    {
      icon: TrendingUp,
      badge: 'Progress Tracking',
      title: 'Progress smarter. Move better.',
      description: 'Track your mobility streaks, joint health improvements, and workout consistency. Watch your movement quality transform.',
      gradient: 'from-orange-500 to-yellow-500',
      showProgress: true
    }
  ];

  return (
    <section id="features" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {features.map((feature, idx) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.1 }}
            className={`grid lg:grid-cols-2 gap-12 items-center mb-32 ${
              idx % 2 === 1 ? 'lg:flex-row-reverse' : ''
            }`}
          >
            {/* Content */}
            <div className={idx % 2 === 1 ? 'lg:order-2' : ''}>
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r ${feature.gradient} bg-opacity-20 mb-6`}>
                <feature.icon className="w-4 h-4" />
                <span className="text-sm font-medium">{feature.badge}</span>
              </div>
              
              <h2 className="text-4xl sm:text-5xl font-bold mb-6">{feature.title}</h2>
              <p className="text-lg text-gray-400 mb-8">{feature.description}</p>
              
              {feature.prompts && (
                <div className="space-y-3">
                  {feature.prompts.map(prompt => (
                    <div key={prompt} className="flex items-center gap-3 text-gray-300">
                      <div className="w-2 h-2 rounded-full bg-dominion-cobalt" />
                      <span className="text-sm italic">{prompt}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Visual */}
            <div className={`relative ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
              <div className="bg-dominion-card rounded-3xl p-8 border border-white/10">
                {feature.showProgress ? (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Mobility Streak</span>
                      <span className="text-3xl font-bold text-orange-400">14 days</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full w-2/3 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full" />
                    </div>
                    <div className="grid grid-cols-7 gap-2">
                      {[1,1,1,1,1,0,0].map((done, i) => (
                        <div key={i} className={`aspect-square rounded-lg ${done ? 'bg-dominion-cobalt' : 'bg-white/10'}`} />
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-6`}>
                      <feature.icon className="w-8 h-8 text-white" />
                    </div>
                    {feature.prompts?.slice(0, 2).map((prompt, i) => (
                      <div key={i} className="bg-white/5 rounded-xl p-4">
                        <p className="text-sm text-gray-300">{prompt}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className={`absolute inset-0 bg-gradient-to-r ${feature.gradient} opacity-20 blur-3xl -z-10`} />
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

// ============== MORE FEATURES GRID ==============
const MoreFeaturesSection = () => {
  const features = [
    { icon: Trophy, title: 'Mobility Streaks', desc: 'Build the habit. Track consistency.' },
    { icon: RotateCcw, title: 'Joint CARs Library', desc: 'Full range rotations for every joint.' },
    { icon: Timer, title: 'Timed Flows', desc: 'Guided mobility with built-in timers.' },
    { icon: Target, title: 'End-Range Training', desc: 'Build strength where it matters.' },
    { icon: Watch, title: 'Quick Sessions', desc: '5-minute flows for busy days.' },
    { icon: Calculator, title: 'Recovery Tracker', desc: 'Know when to push, when to rest.' },
  ];

  return (
    <section className="py-24 bg-dominion-card/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold mb-4">More to love</h2>
          <p className="text-gray-400">Everything you need for longevity-focused training</p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="card p-6 group cursor-pointer"
            >
              <feature.icon className="w-8 h-8 text-dominion-cobalt mb-4 group-hover:scale-110 transition-transform" />
              <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
              <p className="text-gray-400 text-sm">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ============== PROGRAMS SECTION ==============
const ProgramsSection = ({ programs }) => (
  <section id="programs" className="py-24">
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mb-16"
      >
        <h2 className="text-4xl font-bold mb-4">Training Programs</h2>
        <p className="text-gray-400 max-w-2xl mx-auto">
          Structured programs that prioritize mobility as the foundation of strength
        </p>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-8">
        {programs.map((program, i) => (
          <motion.div
            key={program.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="card p-8 group cursor-pointer"
          >
            <div className="flex items-start justify-between mb-6">
              <div>
                <span className={`text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full ${
                  program.focus === 'mobility' 
                    ? 'bg-emerald-500/20 text-emerald-400' 
                    : 'bg-dominion-cobalt/20 text-dominion-cobalt'
                }`}>
                  {program.focus} Focus
                </span>
                <h3 className="text-2xl font-bold mt-4">{program.name}</h3>
              </div>
              <ChevronRight className="w-6 h-6 text-gray-600 group-hover:text-dominion-cobalt group-hover:translate-x-1 transition-all" />
            </div>
            
            <p className="text-gray-400 mb-6">{program.description}</p>
            
            <div className="flex items-center gap-6 text-sm text-gray-500">
              <span className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {program.duration_weeks} weeks
              </span>
              <span className="flex items-center gap-2">
                <Dumbbell className="w-4 h-4" />
                {program.workouts_per_week}x/week
              </span>
              <span className="px-3 py-1 rounded-full bg-white/5 capitalize">
                {program.difficulty}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

// ============== EXERCISE LIBRARY SECTION ==============
const LibrarySection = ({ exercises }) => {
  const [filter, setFilter] = useState('all');
  const categories = ['all', 'mobility', 'warmup', 'strength', 'cooldown'];
  
  const filteredExercises = exercises.filter(ex => 
    filter === 'all' || ex.category === filter
  ).slice(0, 8);

  return (
    <section id="library" className="py-24 bg-dominion-card/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl font-bold mb-4">Exercise Library</h2>
          <p className="text-gray-400">Mobility drills and exercises for every joint</p>
        </motion.div>

        {/* Filter Tabs */}
        <div className="flex justify-center gap-2 mb-12 flex-wrap">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
                filter === cat
                  ? 'bg-dominion-cobalt text-white'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10'
              }`}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>

        {/* Exercise Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredExercises.map((exercise, i) => (
            <motion.div
              key={exercise.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="card overflow-hidden group cursor-pointer"
            >
              <div className="aspect-video bg-white/5 relative overflow-hidden">
                {exercise.thumbnail_url ? (
                  <img 
                    src={exercise.thumbnail_url} 
                    alt={exercise.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Dumbbell className="w-8 h-8 text-gray-600" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    exercise.category === 'mobility' ? 'bg-emerald-500/80' :
                    exercise.category === 'strength' ? 'bg-purple-500/80' :
                    exercise.category === 'warmup' ? 'bg-orange-500/80' :
                    'bg-blue-500/80'
                  }`}>
                    {exercise.category}
                  </span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold mb-1">{exercise.name}</h3>
                <p className="text-gray-400 text-sm line-clamp-2">{exercise.description}</p>
                {exercise.target_joints?.length > 0 && (
                  <div className="flex gap-2 mt-3">
                    {exercise.target_joints.slice(0, 2).map(joint => (
                      <span key={joint} className="text-xs text-gray-500 bg-white/5 px-2 py-1 rounded">
                        {joint}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ============== ARCHER AI SECTION ==============
const ArcherSection = ({ onOpenChat }) => (
  <section id="archer" className="py-24">
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      <div className="grid lg:grid-cols-2 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-emerald-500/20 to-teal-500/20 mb-6">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-medium text-emerald-400">AI-Powered</span>
          </div>
          
          <h2 className="text-4xl sm:text-5xl font-bold mb-6">
            Meet Archer.
            <br />
            <span className="text-gray-400">Your mobility expert.</span>
          </h2>
          
          <p className="text-lg text-gray-400 mb-8">
            Ask anything about joint health, mobility drills, or recovery protocols. 
            Archer understands functional movement and helps you move better, longer.
          </p>

          <button
            onClick={onOpenChat}
            data-testid="open-archer-btn"
            className="btn-primary flex items-center gap-2"
          >
            <MessageCircle className="w-5 h-5" />
            Try Archer AI
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="relative"
        >
          <div className="bg-dominion-card rounded-3xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
                <MessageCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h4 className="font-bold">Archer</h4>
                <p className="text-xs text-gray-400">Mobility Coach</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="bg-white/5 rounded-2xl rounded-bl-sm p-4 max-w-[80%]">
                <p className="text-sm">How can I improve my hip mobility for deeper squats?</p>
              </div>
              <div className="bg-dominion-cobalt/20 rounded-2xl rounded-br-sm p-4 max-w-[85%] ml-auto">
                <p className="text-sm">Great question! For deeper squats, focus on three key areas: hip flexor length, ankle dorsiflexion, and hip external rotation. Start with 90/90 switches and deep squat holds...</p>
              </div>
            </div>
          </div>
          <div className="absolute inset-0 bg-emerald-500/20 blur-3xl -z-10" />
        </motion.div>
      </div>
    </div>
  </section>
);

// ============== TESTIMONIALS ==============
const TestimonialsSection = () => {
  const testimonials = [
    {
      name: 'Sarah K.',
      role: 'Physical Therapist',
      content: 'Finally an app that understands mobility is the foundation. My patients love the guided flows.',
      avatar: 'S'
    },
    {
      name: 'Marcus J.',
      role: 'Strength Coach',
      content: 'The mobility-first approach has transformed how I program for my athletes. Less injuries, better performance.',
      avatar: 'M'
    },
    {
      name: 'Elena R.',
      role: 'Yoga Instructor',
      content: 'Archer AI gives advice that rivals my years of training. The joint CARs library is comprehensive.',
      avatar: 'E'
    }
  ];

  return (
    <section className="py-24 bg-dominion-card/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-4"
        >
          <div className="flex justify-center gap-1 mb-4">
            {[1,2,3,4,5].map(i => (
              <Star key={i} className="w-6 h-6 fill-yellow-500 text-yellow-500" />
            ))}
          </div>
          <h2 className="text-4xl font-bold mb-4">Trusted by movement professionals</h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6 mt-12">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="card p-6"
            >
              <p className="text-gray-300 mb-6">&quot;{t.content}&quot;</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-dominion-cobalt to-purple-500 flex items-center justify-center font-bold">
                  {t.avatar}
                </div>
                <div>
                  <p className="font-semibold">{t.name}</p>
                  <p className="text-sm text-gray-400">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ============== CTA SECTION ==============
const CTASection = ({ onJoinWaitlist, waitlistCount }) => (
  <section className="py-24">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <h2 className="text-4xl sm:text-5xl font-bold mb-6">
          Ready to move better?
        </h2>
        <p className="text-lg text-gray-400 mb-8 max-w-2xl mx-auto">
          Join the waitlist and be the first to know when Dominion launches.
          Early access members get lifetime premium features.
        </p>
        <button
          onClick={onJoinWaitlist}
          className="btn-primary text-lg px-10 py-4 glow-cobalt"
        >
          Join the Waitlist
        </button>
        {waitlistCount > 0 && (
          <p className="text-gray-500 text-sm mt-4">
            <span className="text-dominion-cobalt font-semibold">{waitlistCount.toLocaleString()}</span> people already joined
          </p>
        )}
      </motion.div>
    </div>
  </section>
);

// ============== FOOTER ==============
const Footer = () => (
  <footer className="py-12 border-t border-white/10">
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-dominion-cobalt to-cyan-500 flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold">Dominion</span>
        </div>
        
        <p className="text-gray-500 text-sm">
          © 2025 Dominion. Mobility-first fitness.
        </p>
        
        <div className="flex items-center gap-4">
          <a href="#" className="text-gray-400 hover:text-white transition-colors">
            <Instagram className="w-5 h-5" />
          </a>
        </div>
      </div>
    </div>
  </footer>
);

// ============== WAITLIST MODAL ==============
const WaitlistModal = ({ isOpen, onClose, onSuccess }) => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter your email');
      return;
    }
    
    // Basic email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const response = await api.post('/api/waitlist', {
        email: email.trim(),
        name: name.trim() || null
      });
      
      setSuccess(response.data);
      onSuccess(response.data);
    } catch (err) {
      console.error('Waitlist error:', err);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setEmail('');
    setName('');
    setError('');
    setSuccess(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={handleClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="card p-8 max-w-md w-full"
        >
          {success ? (
            // Success State
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-emerald-500/20 flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-emerald-400" />
              </div>
              <h2 className="text-2xl font-bold mb-2">
                {success.already_registered ? "You're already on the list!" : "You're on the list!"}
              </h2>
              <p className="text-gray-400 mb-6">
                {success.already_registered 
                  ? `We already have your email. You're #${success.position} on the waitlist.`
                  : `Thanks for joining! You're #${success.position} on the waitlist.`
                }
              </p>
              <div className="bg-dominion-card rounded-xl p-4 mb-6">
                <p className="text-sm text-gray-400 mb-1">Your position</p>
                <p className="text-4xl font-bold text-dominion-cobalt">#{success.position}</p>
              </div>
              <button
                onClick={handleClose}
                className="btn-primary w-full"
              >
                Got it!
              </button>
            </div>
          ) : (
            // Form State
            <>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Join the Waitlist</h2>
                <button onClick={handleClose} className="p-2 hover:bg-white/10 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-gray-400 mb-6">
                Be the first to experience Dominion. Early members get lifetime premium access.
              </p>

              {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg mb-6 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Email *</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full"
                    data-testid="waitlist-email"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Name (optional)</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full"
                    data-testid="waitlist-name"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  data-testid="waitlist-submit"
                  className="w-full btn-primary py-4 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <Mail className="w-5 h-5" />
                      Join Waitlist
                    </>
                  )}
                </button>
              </form>

              <p className="text-center text-gray-500 text-xs mt-6">
                We respect your privacy. No spam, ever.
              </p>
            </>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// ============== ARCHER CHAT ==============
const ArcherChat = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hey! I'm Archer, your mobility coach. Ask me anything about joint health, mobility drills, or movement optimization. What would you like to work on?"
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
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
      setMessages(prev => [...prev, { role: 'assistant', content: response.data.response }]);
    } catch (err) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: "I'm having trouble connecting. Please try again. Move well!" 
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
      <div className="bg-dominion-card border-b border-white/10 px-4 py-4 flex items-center gap-4">
        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg">
          <X className="w-5 h-5" />
        </button>
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
          <MessageCircle className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="font-bold">Archer</h2>
          <p className="text-xs text-gray-400">Mobility Coach AI</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-4 rounded-2xl ${
              msg.role === 'user' 
                ? 'bg-dominion-cobalt rounded-br-sm' 
                : 'bg-dominion-card rounded-bl-sm'
            }`}>
              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-dominion-card p-4 rounded-2xl rounded-bl-sm">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-dominion-card border-t border-white/10 p-4">
        <div className="flex gap-3 max-w-4xl mx-auto">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Ask about mobility, recovery, or training..."
            className="flex-1"
          />
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="w-12 h-12 rounded-xl bg-dominion-cobalt flex items-center justify-center disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

// ============== MAIN APP ==============

// Fallback data when API is unavailable
const FALLBACK_EXERCISES = [
  {
    id: '1',
    name: '90/90 Hip Switch',
    description: 'Seated hip rotation drill that improves internal and external rotation of both hips.',
    category: 'mobility',
    target_joints: ['hip'],
    thumbnail_url: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400'
  },
  {
    id: '2',
    name: 'Thoracic Spine Rotation',
    description: 'Open book stretch to improve mid-back rotation and reduce shoulder stress.',
    category: 'mobility',
    target_joints: ['thoracic'],
    thumbnail_url: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400'
  },
  {
    id: '3',
    name: 'Ankle CARs',
    description: 'Controlled Articular Rotations for the ankle. Improves range and joint health.',
    category: 'mobility',
    target_joints: ['ankle'],
    thumbnail_url: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400'
  },
  {
    id: '4',
    name: 'Shoulder CARs',
    description: 'Full shoulder circles with control. Maintains joint capsule health.',
    category: 'mobility',
    target_joints: ['shoulder'],
    thumbnail_url: 'https://images.unsplash.com/photo-1434682881908-b43d0467b798?w=400'
  },
  {
    id: '5',
    name: 'Hip PAILs/RAILs',
    description: 'Progressive Angular Isometric Loading - build strength at end ranges of hip flexion.',
    category: 'mobility',
    target_joints: ['hip'],
    thumbnail_url: 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?w=400'
  },
  {
    id: '6',
    name: "World's Greatest Stretch",
    description: 'Multi-joint dynamic stretch hitting hips, thoracic spine, and hamstrings.',
    category: 'warmup',
    target_joints: ['hip', 'thoracic'],
    thumbnail_url: 'https://images.unsplash.com/photo-1518459031867-a89b944bffe4?w=400'
  },
  {
    id: '7',
    name: 'Goblet Squat',
    description: 'Front-loaded squat variation great for depth and core stability.',
    category: 'strength',
    target_joints: ['hip', 'knee'],
    thumbnail_url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400'
  },
  {
    id: '8',
    name: 'Romanian Deadlift',
    description: 'Hip hinge movement targeting posterior chain development.',
    category: 'strength',
    target_joints: ['hip'],
    thumbnail_url: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400'
  },
  {
    id: '9',
    name: 'Push-Up',
    description: 'Classic upper body push movement for chest, shoulders, and triceps.',
    category: 'strength',
    target_joints: ['shoulder'],
    thumbnail_url: 'https://images.unsplash.com/photo-1598971639058-fab3c3109a00?w=400'
  },
  {
    id: '10',
    name: 'Box Breathing',
    description: '4-4-4-4 breathing pattern for parasympathetic activation and recovery.',
    category: 'cooldown',
    target_joints: [],
    thumbnail_url: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=400'
  },
  {
    id: '11',
    name: 'Deep Squat Hold',
    description: 'Passive squat position to open hips and improve ankle dorsiflexion.',
    category: 'mobility',
    target_joints: ['hip', 'ankle'],
    thumbnail_url: 'https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=400'
  },
  {
    id: '12',
    name: 'Cat-Cow Flow',
    description: 'Spinal flexion and extension to warm up the entire back.',
    category: 'warmup',
    target_joints: ['spine', 'thoracic'],
    thumbnail_url: 'https://images.unsplash.com/photo-1552196563-55cd4e45efb3?w=400'
  }
];

const FALLBACK_PROGRAMS = [
  {
    id: 'program-1',
    name: 'Mobility First Foundation',
    description: '4-week program focused on building mobility as the foundation of strength. Perfect for beginners or those returning to training.',
    duration_weeks: 4,
    workouts_per_week: 4,
    difficulty: 'intermediate',
    focus: 'hybrid'
  },
  {
    id: 'program-2',
    name: 'Longevity Protocol',
    description: '6-week program emphasizing joint health and sustainable strength. Train for decades, not just months.',
    duration_weeks: 6,
    workouts_per_week: 3,
    difficulty: 'beginner',
    focus: 'mobility'
  }
];

function App() {
  const [showWaitlistModal, setShowWaitlistModal] = useState(false);
  const [showArcher, setShowArcher] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [waitlistCount, setWaitlistCount] = useState(247);
  
  const [exercises, setExercises] = useState(FALLBACK_EXERCISES);
  const [programs, setPrograms] = useState(FALLBACK_PROGRAMS);
  const [loading, setLoading] = useState(true);

  // Scroll handler
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Load data
  const loadData = useCallback(async () => {
    try {
      // Seed database
      await api.post('/api/seed').catch(() => {});
      
      // Load all data in parallel
      const [exercisesRes, programsRes, countRes] = await Promise.all([
        api.get('/api/exercises').catch(() => ({ data: null })),
        api.get('/api/programs').catch(() => ({ data: null })),
        api.get('/api/waitlist/count').catch(() => ({ data: { count: 247 } }))
      ]);
      
      // Use API data if available, otherwise keep fallback data
      if (exercisesRes.data && exercisesRes.data.length > 0) {
        setExercises(exercisesRes.data);
      }
      if (programsRes.data && programsRes.data.length > 0) {
        setPrograms(programsRes.data);
      }
      setWaitlistCount(countRes.data?.count || 247);
    } catch (err) {
      console.error('Error loading data:', err);
      // Keep using fallback data
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleWaitlistSuccess = (data) => {
    setWaitlistCount(data.position);
  };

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
      <Header 
        onJoinWaitlist={() => setShowWaitlistModal(true)} 
        waitlistCount={waitlistCount}
        isScrolled={isScrolled}
      />
      
      <main>
        <HeroSection 
          onJoinWaitlist={() => setShowWaitlistModal(true)} 
          waitlistCount={waitlistCount}
        />
        <FeaturesSection />
        <MoreFeaturesSection />
        <ProgramsSection programs={programs} />
        <LibrarySection exercises={exercises} />
        <ArcherSection onOpenChat={() => setShowArcher(true)} />
        <TestimonialsSection />
        <CTASection 
          onJoinWaitlist={() => setShowWaitlistModal(true)} 
          waitlistCount={waitlistCount}
        />
      </main>

      <Footer />

      <WaitlistModal
        isOpen={showWaitlistModal}
        onClose={() => setShowWaitlistModal(false)}
        onSuccess={handleWaitlistSuccess}
      />

      <AnimatePresence>
        {showArcher && (
          <ArcherChat 
            isOpen={showArcher} 
            onClose={() => setShowArcher(false)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
