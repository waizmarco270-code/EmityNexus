import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface MascotProps {
  mood: string;
  size?: number;
}

const Mascot: React.FC<MascotProps> = ({ mood, size = 100 }) => {
  const getColor = () => {
    switch (mood) {
      case 'HAPPY': return '#00f3ff';
      case 'THINKING': return '#bc13fe';
      case 'SLEEPING': return '#60a5fa';
      case 'EXCITED': return '#facc15';
      case 'ANGRY': return '#ef4444';
      case 'COOL': return '#6366f1';
      case 'LOVE': return '#ec4899';
      case 'SAD': return '#3b82f6';
      case 'ZEN': return '#34d399';
      case 'GLITCH': return '#ffffff';
      default: return '#00f3ff';
    }
  };

  const color = getColor();

  // --- Body Animations ---
  const bodyVariants = {
    HAPPY: { y: [0, -5, 0], transition: { duration: 3, repeat: Infinity, ease: "easeInOut" } },
    EXCITED: { y: [0, -15, 0], scale: [1, 1.1, 1], rotate: [0, -3, 3, 0], transition: { duration: 0.4, repeat: Infinity } },
    SLEEPING: { scale: [1, 1.02, 1], rotate: 0, transition: { duration: 2.5, repeat: Infinity, ease: "easeInOut" } },
    THINKING: { rotate: [0, 2, -2, 0], transition: { duration: 4, repeat: Infinity } },
    ANGRY: { x: [-1, 1, -1], transition: { duration: 0.1, repeat: Infinity } },
    COOL: { y: [0, -2, 0], transition: { duration: 4, repeat: Infinity, ease: "easeInOut" } },
    LOVE: { scale: [1, 1.05, 1], transition: { duration: 0.8, repeat: Infinity } },
    SAD: { y: [0, 5, 0], transition: { duration: 3, repeat: Infinity } },
    ZEN: { y: [0, -10, 0], transition: { duration: 5, repeat: Infinity, ease: "easeInOut" } },
    GLITCH: { x: [0, -2, 2, -1, 0], opacity: [1, 0.8, 1], transition: { duration: 0.2, repeat: Infinity, repeatDelay: 2 } }
  };

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      
      {/* Ambient Glow */}
      <motion.div
        className="absolute rounded-full opacity-30 blur-2xl"
        style={{ backgroundColor: color, width: '100%', height: '100%' }}
        animate={{ scale: [0.8, 1.1, 0.8], opacity: [0.2, 0.5, 0.2] }}
        transition={{ duration: 3, repeat: Infinity }}
      />

      {/* Particles: Zzz for Sleeping */}
      <AnimatePresence>
        {mood === 'SLEEPING' && (
           <div className="absolute top-0 right-0 w-full h-full pointer-events-none">
             {[1,2,3].map(i => (
               <motion.div
                 key={`z-${i}`}
                 initial={{ opacity: 0, x: 20, y: -10, scale: 0.5 }}
                 animate={{ opacity: [0, 1, 0], x: 50 + (i*15), y: -50 - (i*15), scale: 1 }}
                 transition={{ duration: 2.5, delay: i * 0.8, repeat: Infinity }}
                 className="absolute top-1/4 right-0 font-bold text-blue-300 font-cyber z-20"
                 style={{ fontSize: size * 0.2 }}
               >Z</motion.div>
             ))}
           </div>
        )}
      </AnimatePresence>

       {/* Particles: Hearts for Love */}
       <AnimatePresence>
        {mood === 'LOVE' && (
             <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
                {[1, 2].map(i => (
                    <motion.div
                        key={`h-${i}`}
                        initial={{ opacity: 0, y: 0, scale: 0.5 }}
                        animate={{ opacity: [0, 1, 0], y: -60, scale: 1.2 }}
                        transition={{ duration: 2, delay: i, repeat: Infinity }}
                        className="absolute top-0 left-1/2 -translate-x-1/2 text-pink-500 text-2xl"
                    >❤️</motion.div>
                ))}
             </div>
        )}
      </AnimatePresence>

      {/* Main Character Body */}
      <motion.div
        className="w-full h-full rounded-full bg-black relative overflow-hidden shadow-2xl z-10 flex flex-col items-center justify-center border-2"
        style={{ borderColor: color, boxShadow: `0 0 ${mood === 'GLITCH' ? '5px' : '20px'} ${color}` }}
        animate={bodyVariants[mood as keyof typeof bodyVariants] || bodyVariants.HAPPY}
      >
        {/* Eyes */}
        <div className="absolute top-[35%] w-full flex justify-center gap-[15%] items-center h-[20%]">
           {/* Left Eye */}
           <Eye mood={mood} color={color} side="left" size={size} />
           {/* Right Eye */}
           <Eye mood={mood} color={color} side="right" size={size} />
        </div>

        {/* Mouth */}
        <div className="absolute bottom-[25%] w-full flex justify-center items-start h-[15%]">
            <Mouth mood={mood} color={color} size={size} />
        </div>

        {/* Effects Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/5 to-transparent bg-[length:100%_4px] pointer-events-none opacity-30" />
        {mood === 'GLITCH' && (
             <div className="absolute inset-0 bg-red-500/10 mix-blend-overlay animate-pulse pointer-events-none" />
        )}

      </motion.div>
    </div>
  );
};

const Eye = ({ mood, color, side, size }: any) => {
    const eyeSize = size * 0.25; // Base eye height
    
    // Special Eyes
    if (mood === 'LOVE') return <div style={{ fontSize: eyeSize }} className="animate-pulse">❤️</div>;
    if (mood === 'COOL') return (
        // Sunglasses Lens
        <div 
            className={`bg-black border-2 border-indigo-400 relative ${side === 'left' ? 'rounded-l-full rounded-tr-md' : 'rounded-r-full rounded-tl-md'}`}
            style={{ width: size * 0.22, height: size * 0.18, marginRight: side === 'left' ? -2 : 0, marginLeft: side === 'right' ? -2 : 0 }}
        >
            <div className="absolute top-1 left-1 w-2 h-1 bg-white/50 rounded-full transform -rotate-45" />
        </div>
    );

    // Shape Logic
    let borderRadius = '50%';
    let height: any = eyeSize;
    let width = size * 0.15;
    let rotate = 0;
    let bg = 'white';

    if (mood === 'SLEEPING' || mood === 'ZEN') {
        height = size * 0.02;
        width = size * 0.18;
        bg = 'transparent';
        return (
             <div 
                style={{ width, height, borderColor: mood === 'ZEN' ? '#34d399' : '#93c5fd' }} 
                className={`border-t-4 rounded-t-full ${mood === 'ZEN' ? 'mt-2' : ''} ${mood === 'SLEEPING' ? 'opacity-70' : ''}`} 
             />
        );
    }

    if (mood === 'ANGRY') {
        height = eyeSize * 0.6;
        borderRadius = '5px';
        rotate = side === 'left' ? 15 : -15;
    }

    if (mood === 'SAD') {
         height = eyeSize * 0.6;
         borderRadius = '50% 50% 0 0';
    }

    if (mood === 'GLITCH') {
        return (
            <div className="relative">
                <div className="absolute -inset-1 bg-red-500 opacity-50 blur-sm animate-pulse" />
                <div style={{ width: width, height: height * 0.8 }} className="bg-white rounded-none" />
            </div>
        )
    }

    return (
        <motion.div 
             className="bg-white relative"
             style={{ 
                 width, 
                 borderRadius,
                 boxShadow: `0 0 10px ${color}`,
                 rotate
             }}
             animate={
                 mood === 'EXCITED' ? { height: [height, height * 1.2, height], width: [width, width * 1.1, width] } :
                 mood === 'THINKING' ? { height: height * 0.3 } :
                 { height: [height, size * 0.02, height] } // Blink
             }
             transition={
                 mood === 'EXCITED' ? { duration: 0.2, repeat: Infinity } :
                 mood === 'THINKING' ? { duration: 0.5 } :
                 { delay: Math.random() * 4 + 1, duration: 0.15, repeat: Infinity, repeatDelay: Math.random() * 5 + 2 }
             }
        >
            {mood === 'EXCITED' && (
                <div className="absolute inset-0 flex items-center justify-center">
                     <div className="w-1/3 h-1/3 bg-black rounded-full" />
                </div>
            )}
        </motion.div>
    );
}

const Mouth = ({ mood, color, size }: any) => {
    const width = size * 0.3;
    const stroke = size * 0.03;

    if (mood === 'HAPPY' || mood === 'EXCITED') 
        return <div style={{ width, height: width/2, borderColor: color, borderBottomWidth: stroke }} className="rounded-b-full" />;
    
    if (mood === 'SAD') 
        return <div style={{ width, height: width/2, borderColor: color, borderTopWidth: stroke, marginTop: size * 0.05 }} className="rounded-t-full" />;
    
    if (mood === 'ANGRY') 
        return <div style={{ width: width * 0.8, height: stroke, backgroundColor: 'white' }} />;
    
    if (mood === 'THINKING') 
        return <div style={{ width: width * 0.5, height: stroke * 1.5, backgroundColor: 'white', opacity: 0.5 }} className="rounded-full" />;
    
    if (mood === 'SLEEPING') 
        return <div style={{ width: size * 0.08, height: size * 0.08, borderColor: 'white', borderWidth: 2 }} className="rounded-full opacity-50" />;
    
    if (mood === 'COOL')
         return <div style={{ width: width * 0.6, height: stroke, backgroundColor: 'white' }} className="rounded-full" />;

    if (mood === 'LOVE') 
        return <div style={{ width: width * 0.4, height: width * 0.2, borderColor: color, borderBottomWidth: stroke }} className="rounded-b-full" />;

    if (mood === 'ZEN')
        return <div style={{ width: width * 0.2, height: width * 0.1, borderColor: color, borderBottomWidth: stroke }} className="rounded-b-full opacity-80" />;

    if (mood === 'GLITCH')
        return <div style={{ width, height: stroke }} className="bg-white animate-pulse" />;

    // Default
    return <div style={{ width, height: stroke }} className="bg-white rounded-full" />;
}

export default Mascot;