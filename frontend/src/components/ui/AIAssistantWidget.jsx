import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useSpring, useTransform, useMotionValue } from 'framer-motion';
import { X, Sparkles, ChevronRight, Play } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

// Typewriter effect component for AI-like text rendering
const TypewriterText = ({ text }) => {
  const [displayedText, setDisplayedText] = useState("");
  
  useEffect(() => {
    setDisplayedText("");
    let i = 0;
    const interval = setInterval(() => {
      setDisplayedText(text.slice(0, i));
      i++;
      if (i > text.length) {
        clearInterval(interval);
      }
    }, 25); // Speed of typing
    return () => clearInterval(interval);
  }, [text]);

  return <span>{displayedText}</span>;
};

const Robot3D = ({ isHovered, botState }) => {
  return (
    <div className="relative w-[140px] h-[140px] flex items-center justify-center select-none" style={{ perspective: '800px' }}>
      
      {/* 1. Subtle floor shadow that pulses with floating */}
      <div 
        className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[70px] h-[8px] rounded-full bg-black/30 blur-[4px] transition-all duration-1000"
        style={{
          transform: `translateX(-50%) scale(${isHovered ? 0.8 : 1})`,
          opacity: isHovered ? 0.4 : 0.6,
        }}
      />

      {/* 2. Floating Robot Container */}
      <motion.div 
        className="relative w-[100px] h-[120px] flex flex-col items-center"
        animate={{ y: isHovered ? [0, -8, 0] : [0, -5, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        
        {/* Neon blue background glow */}
        <div className="absolute inset-0 rounded-full bg-cyan-500/10 blur-xl pointer-events-none" />

        {/* --- LEFT ARM (Waving Arm!) --- */}
        <motion.div 
          className="absolute -left-6 top-[40px] w-[24px] h-[45px] origin-top-right z-20"
          animate={isHovered ? { rotate: [-10, -45, -10, -45, -10] } : { rotate: [-10, 10, -10] }}
          transition={isHovered ? { duration: 1.5, repeat: Infinity, ease: "easeInOut" } : { duration: 3, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Shoulder joint */}
          <div className="w-[12px] h-[12px] rounded-full bg-slate-300 border border-slate-400 absolute right-0 top-0 shadow-md bg-gradient-to-br from-white to-slate-400" />
          
          {/* Arm shaft */}
          <div className="w-[8px] h-[30px] rounded-full bg-gradient-to-b from-white to-slate-200 border border-slate-300 absolute right-[2px] top-[8px] shadow-sm flex flex-col justify-end items-center">
            {/* Glowing contour line */}
            <div className="w-[2px] h-[15px] bg-cyan-400 rounded-full animate-pulse shadow-[0_0_5px_#22d3ee]" />
          </div>
          
          {/* Hand with glowing blue dot */}
          <div className="w-[14px] h-[14px] rounded-full bg-gradient-to-br from-white to-slate-300 border border-slate-400 absolute left-0 bottom-0 shadow-md flex items-center justify-center">
            {/* Waving blue orb */}
            <div className="w-[5px] h-[5px] rounded-full bg-cyan-400 animate-ping absolute" />
            <div className="w-[5px] h-[5px] rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
          </div>
        </motion.div>


        {/* --- ROBOT HEAD --- */}
        <motion.div 
          className="relative w-[76px] h-[56px] rounded-[28px]/[24px] bg-gradient-to-br from-white via-slate-50 to-slate-300 border border-slate-400/80 shadow-[0_6px_12px_rgba(0,0,0,0.15)] flex items-center justify-center z-30"
          animate={{ y: [0, -2, 0], rotate: isHovered ? [0, -3, 3, 0] : 0 }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Head Glossy Reflection Overlay */}
          <div className="absolute top-0.5 left-2 right-2 h-[12px] bg-gradient-to-b from-white/80 to-transparent rounded-full pointer-events-none" />

          {/* Side Ears / Headphone Rings */}
          <div className="absolute -left-[5px] top-1/2 -translate-y-1/2 w-[8px] h-[22px] rounded-l-full bg-slate-400 border border-r-0 border-slate-500 flex items-center justify-center shadow-inner">
            <div className="w-[3px] h-[14px] bg-cyan-400 rounded-full shadow-[0_0_5px_#22d3ee]" />
          </div>
          <div className="absolute -right-[5px] top-1/2 -translate-y-1/2 w-[8px] h-[22px] rounded-r-full bg-slate-400 border border-l-0 border-slate-500 flex items-center justify-center shadow-inner">
            <div className="w-[3px] h-[14px] bg-cyan-400 rounded-full shadow-[0_0_5px_#22d3ee]" />
          </div>

          {/* Dark Glass Faceplate */}
          <div className="w-[62px] h-[42px] rounded-[20px]/[17px] bg-gradient-to-br from-slate-900 to-black p-1 border border-slate-700/80 shadow-[inset_0_2px_4px_rgba(255,255,255,0.1),_0_0_8px_rgba(34,211,238,0.2)] flex items-center justify-center relative overflow-hidden">
            
            {/* Faceplate Gloss reflection */}
            <div className="absolute -top-6 -left-6 w-16 h-12 bg-white/10 rounded-full rotate-45 pointer-events-none" />

            {/* Glowing Cyan Smiling Eyes */}
            <div className="flex gap-4 items-center mt-1">
              {/* Left Eye */}
              <motion.div 
                className="relative w-[12px] h-[10px] flex items-center justify-center"
                animate={isHovered ? { scaleY: [1, 0.1, 1, 1] } : { scaleY: [1, 1, 0.1, 1, 1] }}
                transition={{ duration: 3, repeat: Infinity, repeatDelay: 1 }}
              >
                {/* SVG for "^" shape */}
                <svg viewBox="0 0 10 8" className="w-full h-full text-cyan-400 fill-none stroke-current" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 7L5 2L9 7" />
                </svg>
                <div className="absolute inset-0 bg-cyan-400/20 blur-[3px]" />
              </motion.div>

              {/* Right Eye */}
              <motion.div 
                className="relative w-[12px] h-[10px] flex items-center justify-center"
                animate={isHovered ? { scaleY: [1, 0.1, 1, 1] } : { scaleY: [1, 1, 0.1, 1, 1] }}
                transition={{ duration: 3, repeat: Infinity, repeatDelay: 1.1 }}
              >
                <svg viewBox="0 0 10 8" className="w-full h-full text-cyan-400 fill-none stroke-current" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 7L5 2L9 7" />
                </svg>
                <div className="absolute inset-0 bg-cyan-400/20 blur-[3px]" />
              </motion.div>
            </div>
          </div>
        </motion.div>


        {/* Neck Joint */}
        <div className="w-[18px] h-[8px] bg-gradient-to-r from-slate-400 via-slate-300 to-slate-500 border border-slate-500 -mt-1 shadow-inner relative z-10" />


        {/* --- ROBOT BODY --- */}
        <div className="w-[56px] h-[52px] rounded-[24px] bg-gradient-to-br from-white via-slate-50 to-slate-300 border border-slate-400/80 shadow-[0_5px_10px_rgba(0,0,0,0.12)] flex flex-col items-center justify-center relative -mt-0.5 z-20 overflow-hidden">
          {/* Body Glossy Reflection Overlay */}
          <div className="absolute top-0.5 left-2 right-2 h-[8px] bg-gradient-to-b from-white/80 to-transparent rounded-full pointer-events-none" />

          {/* Glowing Center Core Seam */}
          <div className="w-[6px] h-[24px] rounded-full bg-slate-900 border border-slate-400 flex items-center justify-center p-[1px] shadow-[inset_0_1px_3px_rgba(0,0,0,0.5)]">
            <div className="w-full h-full rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_#22d3ee]" />
          </div>

          {/* Light-blue contour belt line */}
          <div className="absolute bottom-[6px] left-0 right-0 h-[2px] bg-cyan-400/70 shadow-[0_0_4px_rgba(34,211,238,0.5)]" />
        </div>


        {/* --- RIGHT ARM (Floating/Leaning Arm) --- */}
        <motion.div 
          className="absolute -right-6 top-[40px] w-[24px] h-[45px] origin-top-left z-20"
          animate={{ rotate: [5, -5, 5] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Shoulder joint */}
          <div className="w-[12px] h-[12px] rounded-full bg-slate-300 border border-slate-400 absolute left-0 top-0 shadow-md bg-gradient-to-br from-white to-slate-400" />
          
          {/* Arm shaft */}
          <div className="w-[8px] h-[30px] rounded-full bg-gradient-to-b from-white to-slate-200 border border-slate-300 absolute left-[2px] top-[8px] shadow-sm flex flex-col justify-end items-center">
            {/* Glowing contour line */}
            <div className="w-[2px] h-[15px] bg-cyan-400 rounded-full shadow-[0_0_5px_#22d3ee]" />
          </div>
          
          {/* Hand */}
          <div className="w-[14px] h-[14px] rounded-full bg-gradient-to-br from-white to-slate-300 border border-slate-400 absolute right-0 bottom-0 shadow-md" />
        </motion.div>

      </motion.div>
    </div>
  );
};

export default function AIAssistantWidget() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [botState, setBotState] = useState('idle'); // idle, curious, interactive
  
  const widgetRef = useRef(null);
  
  // Motion values for raw mouse coordinates
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Springs for smooth physics (natural inertia)
  const springConfig = { damping: 20, stiffness: 100, mass: 0.8 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  // 3D Rotation transforms based on smooth mouse position
  const rotateX = useTransform(smoothY, [-100, 100], [15, -15]);
  const rotateY = useTransform(smoothX, [-100, 100], [-15, 15]);
  const rotateZ = useTransform(smoothX, [-100, 100], [-5, 5]);

  // Reset mouse position values immediately when opened or hovered to prevent off-screen shifting
  useEffect(() => {
    if (isOpen || isHovered) {
      mouseX.set(0);
      mouseY.set(0);
    }
  }, [isOpen, isHovered, mouseX, mouseY]);

  useEffect(() => {
    let inactivityTimeout;

    const handleMouseMove = (e) => {
      if (isOpen || isHovered) {
        mouseX.set(0);
        mouseY.set(0);
        return;
      }
      
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;
      
      // Distance from center of screen
      const offsetX = e.clientX - windowWidth / 2;
      const offsetY = e.clientY - windowHeight / 2;
      
      // Scale down movement so it just leans/moves slightly in 3D space
      mouseX.set(offsetX * 0.08);
      mouseY.set(offsetY * 0.08);

      // State transitions based on movement
      if (botState === 'curious' || botState === 'idle') {
        setBotState('interactive');
      }
      
      clearTimeout(inactivityTimeout);
      inactivityTimeout = setTimeout(() => {
        setBotState('curious');
        // Reset position gently when inactive
        mouseX.set(0);
        mouseY.set(0);
      }, 8000); // 8 seconds of inactivity makes it curious
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      clearTimeout(inactivityTimeout);
    };
  }, [isOpen, isHovered, mouseX, mouseY, botState]);

  // Only show if user is logged in
  if (!user) return null;

  // Context-aware dialogue
  const getMessages = () => {
    if (botState === 'curious' && !isOpen && step === 0) {
      return [{ text: "Are you still there? I can help you analyze your calls or navigate the dashboard!", action: "Yes, help me" }];
    }
    return [
      { text: "Hello 👋 I am your AI assistant.", action: "Next" },
      { text: "This platform is an AI call center system.", action: "Next" },
      { text: "You can analyze calls, track performance, and improve customer support.", action: "Next" },
      { text: "Move your cursor around to interact with me! I'll be right here if you need help.", action: "Start" }
    ];
  };

  const messages = getMessages();

  const handleNext = () => {
    if (step < messages.length - 1) {
      setStep(step + 1);
    } else {
      setIsOpen(false);
      setStep(0);
      setBotState('idle');
    }
  };

  const handleSkip = () => {
    setIsOpen(false);
    setStep(0);
    setBotState('idle');
  };

  const toggleOpen = () => {
    if (!isOpen) {
      setIsOpen(true);
      setStep(0);
      setBotState('interactive');
    } else {
      setIsOpen(false);
    }
  };

  return (
    <motion.div 
      drag
      dragMomentum={false}
      className="fixed bottom-8 right-8 z-[9999] flex flex-col items-end"
      style={{ touchAction: 'none' }}
    >
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.8, transformOrigin: "bottom right" }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.8 }}
            transition={{ type: "spring", stiffness: 350, damping: 25 }}
            className="mb-4 w-[340px] rounded-2xl pointer-events-auto shadow-[0_20px_60px_-15px_rgba(59,130,246,0.5)] border border-brand-500/40 overflow-hidden relative cursor-default"
            style={{ background: 'var(--glass-bg)', backdropFilter: 'blur(30px)' }}
          >
            {/* Soft Neon Glow Background Effect */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[250px] h-[120px] bg-brand-500/20 blur-[60px] rounded-full pointer-events-none"></div>

            <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between relative z-10 bg-white/5 dark:bg-black/5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-brand-500/20 to-accent/20 flex items-center justify-center border border-brand-500/40 shadow-[0_0_20px_rgba(59,130,246,0.4)]">
                  <Sparkles className="w-4 h-4 text-brand-500" />
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-[var(--text-primary)] leading-tight">AI Assistant</h3>
                  <p className="text-[11px] text-brand-500 flex items-center gap-1.5 font-bold uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-500 inline-block shadow-[0_0_8px_rgba(59,130,246,0.8)] animate-pulse"></span>
                    Online
                  </p>
                </div>
              </div>
              <button 
                onClick={toggleOpen}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 text-[var(--text-secondary)] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 relative z-10">
              <AnimatePresence mode="wait">
                <motion.div 
                  key={step}
                  initial={{ opacity: 0, x: 15, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -15, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white/90 dark:bg-slate-900/80 border border-brand-500/20 p-5 rounded-xl text-[15px] leading-relaxed text-slate-800 dark:text-slate-100 font-medium relative shadow-lg"
                >
                  {/* Chat bubble tail */}
                  <div className="absolute -bottom-2 right-10 w-4 h-4 bg-white/90 dark:bg-slate-900/80 border-b border-r border-brand-500/20 rotate-45"></div>
                  
                  <TypewriterText text={messages[step].text} />
                </motion.div>
              </AnimatePresence>

              <div className="mt-8 flex items-center justify-between">
                <button 
                  onClick={handleSkip}
                  className="text-[13px] font-bold text-[var(--text-muted)] hover:text-red-500 transition-colors px-3 py-1.5 rounded-lg hover:bg-red-500/10"
                >
                  Skip
                </button>
                <button 
                  onClick={handleNext}
                  className="text-[13px] font-bold bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white px-5 py-2.5 rounded-full transition-all shadow-[0_4px_20px_rgba(59,130,246,0.5)] hover:shadow-[0_6px_25px_rgba(59,130,246,0.7)] hover:-translate-y-0.5 flex items-center gap-1.5"
                >
                  {messages[step].action}
                  {step < messages.length - 1 ? <ChevronRight className="w-4 h-4" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Robot Character Container (3D Physics & Magnetic follow logic) */}
      <motion.div
        style={{ 
          x: smoothX, 
          y: smoothY,
          rotateX,
          rotateY,
          rotateZ,
          perspective: 1000 
        }}
        className="pointer-events-auto"
      >
        <motion.button
          ref={widgetRef}
          onClick={toggleOpen}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          animate={{ 
            y: isOpen ? 0 : isHovered ? -5 : (botState === 'curious' ? [0, -8, 0] : [0, -15, 0]), 
            scale: isHovered && !isOpen ? 1.15 : (botState === 'curious' ? 1.05 : 1),
            rotate: isHovered && !isOpen ? [0, -8, 8, -4, 4, 0] : 0 // Playful wiggle on hover
          }}
          transition={{ 
            y: { duration: botState === 'curious' ? 2 : 4, repeat: isOpen || isHovered ? 0 : Infinity, ease: "easeInOut" },
            rotate: { duration: 0.6, ease: "backOut" },
            scale: { type: "spring", stiffness: 400, damping: 20 }
          }}
          className={`w-[140px] h-[140px] relative cursor-grab active:cursor-grabbing group outline-none flex items-center justify-center transition-opacity duration-700 ${!isOpen && !isHovered && botState === 'idle' ? 'opacity-80 hover:opacity-100' : 'opacity-100'}`}
        >
          {/* Subtle glow behind the robot */}
          <div className="absolute inset-2 rounded-full bg-brand-500/20 blur-3xl opacity-60 group-hover:opacity-100 group-hover:bg-brand-400/50 transition-all duration-500 animate-pulse"></div>
          
          {/* The Robot Avatar */}
          <div className="relative z-10 transition-transform duration-300">
            <Robot3D isHovered={isHovered} botState={botState} />
          </div>
          
          {/* Unread badge / Attention indicator */}
          {!isOpen && step === 0 && (
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", bounce: 0.5 }}
              className="absolute top-2 right-4 w-4 h-4 bg-brand-500 rounded-full border-2 border-white dark:border-[#0f172a] z-20 shadow-[0_0_15px_rgba(59,130,246,0.9)]"
            />
          )}
        </motion.button>
      </motion.div>

    </motion.div>
  );
}
