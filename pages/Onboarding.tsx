
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../contexts/AppContext';
import Mascot from '../components/Mascot';
import { ArrowRight, Check, Terminal, Cpu, Zap, Wifi, Fingerprint } from 'lucide-react';

const TypingText = ({ text, onComplete }: { text: string, onComplete?: () => void }) => {
    const [displayed, setDisplayed] = useState('');
    
    useEffect(() => {
        let i = 0;
        const timer = setInterval(() => {
            setDisplayed(text.substring(0, i + 1));
            i++;
            if (i === text.length) {
                clearInterval(timer);
                if (onComplete) setTimeout(onComplete, 1000);
            }
        }, 40); // Typing speed
        return () => clearInterval(timer);
    }, [text]);

    return <span>{displayed}<span className="animate-pulse">_</span></span>;
};

const Onboarding = () => {
  const { updateUser, completeOnboarding } = useApp();
  const [step, setStep] = useState(0); // 0: Boot, 1: Intro, 2: Identity, 3: System Config, 4: Launch
  const [name, setName] = useState('');
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [bootLines, setBootLines] = useState<string[]>([]);

  // Boot Sequence
  useEffect(() => {
      if (step === 0) {
          const lines = [
              "INITIALIZING NEURAL LINK...",
              "LOADING CORE MODULES [################]",
              "CONNECTING TO NEXUS SERVER...",
              "VERIFYING USER CREDENTIALS...",
              "BIOMETRIC SCAN COMPLETE.",
              "SYSTEM ONLINE."
          ];
          
          let delay = 0;
          lines.forEach((line, i) => {
              setTimeout(() => {
                  setBootLines(prev => [...prev, line]);
                  if (i === lines.length - 1) {
                      setTimeout(() => setStep(1), 1500);
                  }
              }, delay);
              delay += Math.random() * 500 + 200;
          });
      }

      if (step === 3) {
          const timer = setInterval(() => {
              setLoadingProgress(prev => {
                  if (prev >= 100) {
                      clearInterval(timer);
                      setStep(4);
                      return 100;
                  }
                  return prev + 1;
              });
          }, 30);
          return () => clearInterval(timer);
      }
  }, [step]);

  const handleNameSubmit = () => {
      if (!name.trim()) return;
      updateUser({ name });
      setStep(3);
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black text-white font-mono overflow-hidden flex flex-col items-center justify-center">
        
        {/* Cyber Grid Background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#00f3ff05_1px,transparent_1px),linear-gradient(to_bottom,#00f3ff05_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,black_100%)] pointer-events-none" />

        <AnimatePresence mode="wait">
            
            {/* STEP 0: BOOT SEQUENCE */}
            {step === 0 && (
                <motion.div 
                    key="step0"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -20 }}
                    className="w-full max-w-xl p-8 text-neon-blue text-xs md:text-sm leading-relaxed"
                >
                    {bootLines.map((line, i) => (
                        <div key={i} className="mb-1">{line}</div>
                    ))}
                </motion.div>
            )}

            {/* STEP 1: INTRO */}
            {step === 1 && (
                <motion.div 
                    key="step1"
                    initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.1 }}
                    className="flex flex-col items-center text-center gap-8 relative z-10"
                >
                    <motion.div 
                        initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}
                    >
                        <Mascot mood="HAPPY" size={180} />
                    </motion.div>
                    
                    <div className="space-y-4 max-w-md">
                        <h1 className="text-4xl md:text-6xl font-bold font-cyber text-transparent bg-clip-text bg-gradient-to-b from-white to-neon-blue drop-shadow-[0_0_20px_rgba(0,243,255,0.5)]">
                            NEXUS
                        </h1>
                        <div className="text-gray-400 text-lg h-12">
                            <TypingText text="Welcome, Traveler. I am your AI Roadmap Architect." />
                        </div>
                    </div>

                    <motion.button 
                        whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(0,243,255,0.5)" }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setStep(2)}
                        className="mt-8 group px-8 py-3 bg-neon-blue text-black font-bold rounded-full flex items-center gap-2 transition-all"
                    >
                        INITIALIZE LINK <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </motion.button>
                </motion.div>
            )}

            {/* STEP 2: IDENTITY */}
            {step === 2 && (
                <motion.div 
                    key="step2"
                    initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}
                    className="flex flex-col items-center gap-8 max-w-md w-full px-4"
                >
                    <div className="text-center space-y-2">
                        <Fingerprint size={48} className="text-neon-purple mx-auto mb-4 animate-pulse" />
                        <h2 className="text-2xl font-bold font-cyber">IDENTITY VERIFICATION</h2>
                        <p className="text-gray-400 text-sm">Please enter your designation for the neural record.</p>
                    </div>

                    <div className="w-full relative group">
                        <input 
                            autoFocus
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
                            className="w-full bg-black/50 border-2 border-white/20 rounded-xl px-6 py-4 text-center text-2xl text-white font-bold outline-none focus:border-neon-purple focus:shadow-[0_0_30px_rgba(188,19,254,0.3)] transition-all placeholder:text-gray-700"
                            placeholder="ENTER NAME"
                        />
                        <div className="absolute inset-0 rounded-xl bg-neon-purple/5 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity" />
                    </div>

                    <button 
                        onClick={handleNameSubmit}
                        disabled={!name.trim()}
                        className="px-8 py-3 bg-white/10 border border-white/20 rounded-full text-white font-bold hover:bg-neon-purple hover:border-neon-purple disabled:opacity-50 disabled:hover:bg-transparent transition-all flex items-center gap-2"
                    >
                        CONFIRM IDENTITY
                    </button>
                </motion.div>
            )}

            {/* STEP 3: SYSTEM CONFIG */}
            {step === 3 && (
                <motion.div 
                    key="step3"
                    className="w-full max-w-md px-8"
                >
                    <div className="flex justify-between items-end mb-2">
                        <span className="text-neon-blue font-bold text-sm animate-pulse">CONFIGURING WORKSPACE...</span>
                        <span className="text-white font-mono">{loadingProgress}%</span>
                    </div>
                    <div className="h-2 bg-gray-800 rounded-full overflow-hidden border border-white/10">
                        <motion.div 
                            className="h-full bg-neon-blue shadow-[0_0_15px_#00f3ff]"
                            style={{ width: `${loadingProgress}%` }}
                        />
                    </div>
                    <div className="grid grid-cols-3 gap-4 mt-8 text-center">
                        <div className={`transition-all duration-500 ${loadingProgress > 20 ? 'text-green-500 scale-110' : 'text-gray-600'}`}>
                            <Terminal size={24} className="mx-auto mb-2" />
                            <span className="text-[10px] uppercase">Modules</span>
                        </div>
                        <div className={`transition-all duration-500 ${loadingProgress > 50 ? 'text-green-500 scale-110' : 'text-gray-600'}`}>
                            <Wifi size={24} className="mx-auto mb-2" />
                            <span className="text-[10px] uppercase">Uplink</span>
                        </div>
                        <div className={`transition-all duration-500 ${loadingProgress > 80 ? 'text-green-500 scale-110' : 'text-gray-600'}`}>
                            <Cpu size={24} className="mx-auto mb-2" />
                            <span className="text-[10px] uppercase">Neural Net</span>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* STEP 4: LAUNCH */}
            {step === 4 && (
                <motion.div 
                    key="step4"
                    initial={{ opacity: 0, scale: 1.2 }} animate={{ opacity: 1, scale: 1 }}
                    className="text-center space-y-8"
                >
                     <div className="w-32 h-32 bg-neon-blue/20 rounded-full flex items-center justify-center mx-auto relative">
                         <div className="absolute inset-0 bg-neon-blue/20 blur-xl rounded-full animate-pulse" />
                         <Check size={64} className="text-neon-blue relative z-10" />
                     </div>
                     <div>
                        <h1 className="text-4xl font-bold text-white mb-2">WELCOME, {name.toUpperCase()}</h1>
                        <p className="text-gray-400">Protocol established. You are ready to begin.</p>
                     </div>
                     
                     <motion.button 
                        onClick={completeOnboarding}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="px-10 py-4 bg-gradient-to-r from-neon-blue to-neon-purple text-black font-bold text-xl rounded-full shadow-[0_0_30px_rgba(0,243,255,0.4)] hover:shadow-[0_0_50px_rgba(0,243,255,0.6)] transition-all flex items-center gap-2 mx-auto"
                     >
                        <Zap size={24} fill="black" /> ENTER NEXUS
                     </motion.button>
                </motion.div>
            )}

        </AnimatePresence>
    </div>
  );
};

export default Onboarding;
