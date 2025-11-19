
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mic, Lock, Calendar as CalIcon, Shuffle, Smile, Info, 
  X, Copy, RefreshCw, Play, Pause, Trash2, Save, Battery, Wifi, Monitor,
  Dice5, Coins, Terminal, Cpu, Zap, Hourglass, Globe, Shield, Activity,
  Radio, StopCircle, Disc, Maximize2
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import Mascot from '../components/Mascot';

// --- TYPES ---
interface VoiceNote {
  id: string;
  timestamp: string;
  duration: string;
  data: string; // Base64
}

// --- COMPONENTS ---

const ToolCard = ({ icon: Icon, title, color, onClick, desc }: any) => (
  <motion.div
    layoutId={`card-${title}`}
    whileHover={{ scale: 1.02, y: -5 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className="glass-panel p-6 rounded-3xl cursor-pointer flex flex-col items-center justify-center gap-4 border border-white/5 hover:border-white/20 group relative overflow-hidden min-h-[180px]"
  >
    <div className={`absolute inset-0 bg-gradient-to-br from-${color}-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
    
    <div className="absolute top-0 right-0 p-20 bg-gradient-to-bl from-white/5 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity" />
    
    <motion.div 
        className={`p-5 rounded-2xl bg-black/40 text-${color === 'neon-blue' ? 'neon-blue' : color === 'neon-purple' ? 'neon-purple' : color === 'neon-pink' ? 'neon-pink' : color}-400 shadow-[0_0_20px_rgba(0,0,0,0.2)] border border-white/5 group-hover:scale-110 transition-transform duration-300`}
    >
      <Icon size={32} />
    </motion.div>
    
    <div className="text-center z-10">
        <h3 className="font-cyber font-bold text-xl text-white tracking-wide group-hover:text-neon-blue transition-colors">{title}</h3>
        <p className="text-xs text-gray-500 mt-1 font-mono">{desc}</p>
    </div>

    <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity text-gray-600">
        <Maximize2 size={14} />
    </div>
  </motion.div>
);

const ModalLayout = ({ title, icon: Icon, color, onClose, children }: any) => (
    <motion.div 
        layoutId={`card-${title}`}
        className="glass-panel w-full h-full md:h-auto md:min-h-[600px] md:max-h-[90vh] rounded-3xl border border-neon-blue/20 relative overflow-hidden flex flex-col"
    >
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-black/20 backdrop-blur-md z-20">
            <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl bg-${color}-500/10 text-${color === 'neon-blue' ? 'neon-blue' : color === 'neon-purple' ? 'neon-purple' : color}-400 border border-${color}-500/20`}>
                    <Icon size={24} />
                </div>
                <div>
                    <h2 className="text-2xl font-bold font-cyber uppercase tracking-wider">{title}</h2>
                    <div className="h-1 w-12 bg-gradient-to-r from-neon-blue to-transparent mt-1 rounded-full" />
                </div>
            </div>
            <button 
                onClick={onClose}
                className="p-2 hover:bg-white/10 rounded-full transition-colors group"
            >
                <X size={24} className="text-gray-400 group-hover:text-white" />
            </button>
        </div>

        {/* Content */}
        <div className="flex-1 p-6 overflow-y-auto relative custom-scrollbar">
            {/* Background Decor */}
            <div className="absolute top-[-50%] right-[-10%] w-[300px] h-[300px] bg-neon-blue/5 rounded-full blur-[80px] pointer-events-none" />
            <div className="absolute bottom-[-50%] left-[-10%] w-[300px] h-[300px] bg-neon-purple/5 rounded-full blur-[80px] pointer-events-none" />
            
            <div className="relative z-10 h-full">
                {children}
            </div>
        </div>
    </motion.div>
);

// --- TOOL: KEY GEN ---
const KeyGen = () => {
    const [pass, setPass] = useState('');
    const [length, setLength] = useState(16);
    const [useSym, setUseSym] = useState(true);
    const [useNum, setUseNum] = useState(true);
    const [copied, setCopied] = useState(false);

    const generate = () => {
        const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
        const nums = "0123456789";
        const syms = "!@#$%^&*()_+-=[]{}|;:,.<>?";
        
        let valid = chars;
        if (useNum) valid += nums;
        if (useSym) valid += syms;

        let result = "";
        for (let i = 0; i < length; i++) {
            result += valid.charAt(Math.floor(Math.random() * valid.length));
        }
        setPass(result);
        setCopied(false);
    };

    useEffect(() => { generate() }, []);

    const copyToClip = () => {
        navigator.clipboard.writeText(pass);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="flex flex-col items-center justify-center h-full space-y-8">
            <div className="w-full max-w-md relative group">
                <div className="absolute inset-0 bg-neon-blue/20 blur-xl rounded-xl opacity-50 group-hover:opacity-80 transition-opacity" />
                <div 
                    onClick={copyToClip}
                    className="relative bg-black/60 border border-neon-blue/50 rounded-xl p-6 font-mono text-2xl text-center text-neon-blue tracking-wider cursor-pointer hover:bg-black/80 transition-colors flex items-center justify-center gap-4 break-all"
                >
                   {pass}
                   <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-50">
                      {copied ? <Shield size={16} className="text-green-400" /> : <Copy size={16} />}
                   </div>
                </div>
                {copied && <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} className="absolute -bottom-8 left-0 right-0 text-center text-xs text-green-400 font-bold">COPIED TO CLIPBOARD</motion.div>}
            </div>

            <div className="w-full max-w-md space-y-6 bg-white/5 p-6 rounded-2xl border border-white/10">
                <div className="space-y-2">
                    <div className="flex justify-between text-sm text-gray-400">
                        <span>Length</span>
                        <span>{length}</span>
                    </div>
                    <input 
                        type="range" min="8" max="32" value={length} onChange={e => setLength(Number(e.target.value))}
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-neon-blue"
                    />
                </div>
                <div className="flex justify-center gap-4">
                    <button onClick={() => setUseNum(!useNum)} className={`px-4 py-2 rounded-lg border transition-all text-sm font-bold ${useNum ? 'bg-neon-blue/20 border-neon-blue text-neon-blue' : 'border-white/10 text-gray-500'}`}>123 Numbers</button>
                    <button onClick={() => setUseSym(!useSym)} className={`px-4 py-2 rounded-lg border transition-all text-sm font-bold ${useSym ? 'bg-neon-blue/20 border-neon-blue text-neon-blue' : 'border-white/10 text-gray-500'}`}>#@! Symbols</button>
                </div>
                <button 
                    onClick={generate}
                    className="w-full py-4 bg-neon-blue text-black font-bold rounded-xl hover:shadow-[0_0_20px_rgba(0,243,255,0.4)] transition-all flex items-center justify-center gap-2"
                >
                    <RefreshCw size={18} /> REGENERATE KEY
                </button>
            </div>
        </div>
    );
};

// --- TOOL: MOOD LINK ---
const MoodLink = () => {
    const { setMascotMood, mascotMood } = useApp();
    
    const moods = [
        { id: 'HAPPY', label: 'Happy', icon: '😊', color: 'text-neon-blue', border: 'border-neon-blue', bg: 'bg-neon-blue/20' },
        { id: 'EXCITED', label: 'Excited', icon: '🤩', color: 'text-yellow-400', border: 'border-yellow-400', bg: 'bg-yellow-400/20' },
        { id: 'THINKING', label: 'Thinking', icon: '🤔', color: 'text-neon-purple', border: 'border-neon-purple', bg: 'bg-neon-purple/20' },
        { id: 'SLEEPING', label: 'Sleeping', icon: '😴', color: 'text-blue-300', border: 'border-blue-300', bg: 'bg-blue-300/20' },
        { id: 'ANGRY', label: 'Angry', icon: '😡', color: 'text-red-500', border: 'border-red-500', bg: 'bg-red-500/20' },
        { id: 'COOL', label: 'Cool', icon: '😎', color: 'text-indigo-400', border: 'border-indigo-400', bg: 'bg-indigo-400/20' },
        { id: 'LOVE', label: 'Love', icon: '🥰', color: 'text-pink-500', border: 'border-pink-500', bg: 'bg-pink-500/20' },
        { id: 'SAD', label: 'Sad', icon: '😢', color: 'text-blue-500', border: 'border-blue-500', bg: 'bg-blue-500/20' },
        { id: 'ZEN', label: 'Zen', icon: '🧘', color: 'text-emerald-400', border: 'border-emerald-400', bg: 'bg-emerald-400/20' },
        { id: 'GLITCH', label: 'Glitch', icon: '👾', color: 'text-white', border: 'border-white', bg: 'bg-white/20' },
    ];

    return (
        <div className="h-full flex flex-col items-center justify-between gap-8 py-4">
             {/* Mascot Preview */}
             <div className="flex-1 flex items-center justify-center w-full">
                 <div className="relative group">
                     <div className="absolute inset-0 bg-gradient-to-t from-neon-purple/10 to-transparent blur-3xl" />
                     <Mascot mood={mascotMood} size={220} />
                 </div>
             </div>

             {/* Grid */}
             <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 w-full max-w-4xl px-2">
                 {moods.map(m => (
                     <motion.button
                        key={m.id}
                        whileHover={{ scale: 1.05, y: -2 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setMascotMood(m.id)}
                        className={`p-3 rounded-xl border transition-all flex flex-col items-center gap-2 relative overflow-hidden group ${mascotMood === m.id ? `${m.bg} ${m.border} ${m.color}` : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:border-white/20'}`}
                     >
                        <span className="text-2xl z-10 filter drop-shadow-md">{m.icon}</span>
                        <span className="text-[10px] font-bold tracking-widest z-10 uppercase">{m.label}</span>
                        
                        {mascotMood === m.id && (
                             <motion.div 
                               layoutId="activeMood"
                               className="absolute inset-0 bg-white/5 z-0"
                               transition={{ duration: 0.2 }}
                             />
                        )}
                     </motion.button>
                 ))}
             </div>
             
             <div className="text-center">
                <p className="text-[10px] text-gray-500 uppercase tracking-widest">
                    Neural Link Status: <span className="text-green-400">Synchronized</span>
                </p>
             </div>
        </div>
    );
};

// --- TOOL: VOX LOG ---
const VoxLog = () => {
    const [recording, setRecording] = useState(false);
    const [notes, setNotes] = useState<VoiceNote[]>([]);
    const [timer, setTimer] = useState(0);
    const mediaRecorder = useRef<MediaRecorder | null>(null);
    const audioChunks = useRef<Blob[]>([]);
    const timerRef = useRef<any>(null);

    useEffect(() => {
        const saved = localStorage.getItem('nexus_vox');
        if (saved) setNotes(JSON.parse(saved));
    }, []);

    useEffect(() => {
        localStorage.setItem('nexus_vox', JSON.stringify(notes));
    }, [notes]);

    const startRec = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorder.current = new MediaRecorder(stream);
            audioChunks.current = [];

            mediaRecorder.current.ondataavailable = (e) => audioChunks.current.push(e.data);
            mediaRecorder.current.onstop = async () => {
                const blob = new Blob(audioChunks.current, { type: 'audio/webm' });
                const reader = new FileReader();
                reader.readAsDataURL(blob);
                reader.onloadend = () => {
                    const base64 = reader.result as string;
                    const duration = formatTime(timer);
                    setNotes(prev => [{ id: Date.now().toString(), timestamp: new Date().toLocaleString(), duration, data: base64 }, ...prev]);
                    setTimer(0);
                };
            };

            mediaRecorder.current.start();
            setRecording(true);
            timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
        } catch (e) {
            alert("Microphone access denied or unavailable.");
        }
    };

    const stopRec = () => {
        if (mediaRecorder.current) {
            mediaRecorder.current.stop();
            setRecording(false);
            clearInterval(timerRef.current);
        }
    };

    const formatTime = (s: number) => {
        const m = Math.floor(s / 60);
        const sec = s % 60;
        return `${m}:${sec < 10 ? '0' : ''}${sec}`;
    };

    const deleteNote = (id: string) => setNotes(prev => prev.filter(n => n.id !== id));

    return (
        <div className="h-full flex flex-col gap-6">
            {/* Recorder Area */}
            <div className="flex-1 flex flex-col items-center justify-center relative bg-black/30 rounded-2xl border border-white/5 p-8 overflow-hidden">
                {recording && (
                     <div className="absolute inset-0 flex items-center justify-center gap-1 opacity-30">
                        {[...Array(20)].map((_, i) => (
                            <motion.div 
                                key={i}
                                className="w-2 bg-neon-pink"
                                animate={{ height: [10, Math.random() * 100, 10] }}
                                transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 0 }}
                            />
                        ))}
                     </div>
                )}
                
                <div className="relative z-10 flex flex-col items-center gap-4">
                    <div className="font-mono text-4xl font-bold text-white tabular-nums">
                        {formatTime(timer)}
                    </div>
                    <button 
                        onClick={recording ? stopRec : startRec}
                        className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${recording ? 'bg-red-500 shadow-[0_0_30px_rgba(239,68,68,0.6)] scale-110' : 'bg-white text-black hover:bg-neon-pink hover:text-white'}`}
                    >
                        {recording ? <StopCircle size={32} fill="white" className="text-white" /> : <Mic size={32} />}
                    </button>
                    <p className="text-xs text-gray-400 tracking-widest uppercase">{recording ? "Recording in progress..." : "Ready to Capture"}</p>
                </div>
            </div>

            {/* List Area */}
            <div className="h-1/2 overflow-y-auto space-y-2 custom-scrollbar pr-2">
                <h3 className="text-sm font-bold text-gray-400 uppercase mb-2">Encrypted Logs</h3>
                {notes.length === 0 ? (
                    <div className="text-center text-gray-600 py-4">No audio logs found.</div>
                ) : (
                    notes.map(note => (
                        <div key={note.id} className="bg-white/5 p-3 rounded-xl flex items-center justify-between group border border-transparent hover:border-neon-pink/30 transition-colors">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-neon-pink/10 rounded-full text-neon-pink"><Disc size={16} /></div>
                                <div>
                                    <div className="text-xs text-gray-400">{note.timestamp}</div>
                                    <div className="font-bold text-sm">{note.duration} Audio Log</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <audio src={note.data} controls className="h-8 w-32 opacity-50 hover:opacity-100 transition-opacity" />
                                <button onClick={() => deleteNote(note.id)} className="p-2 hover:text-red-500 text-gray-500 transition-colors">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

// --- TOOL: RNG GOD ---
const RngGod = () => {
    const [mode, setMode] = useState<'NUM' | 'COIN' | 'DICE'>('NUM');
    const [result, setResult] = useState<string | number>('?');
    const [animating, setAnimating] = useState(false);

    const roll = () => {
        setAnimating(true);
        
        // Animation duration
        setTimeout(() => {
            setAnimating(false);
            if (mode === 'NUM') setResult(Math.floor(Math.random() * 100) + 1);
            if (mode === 'COIN') setResult(Math.random() > 0.5 ? "HEADS" : "TAILS");
            if (mode === 'DICE') setResult(Math.floor(Math.random() * 6) + 1);
        }, 1000);
    };

    return (
        <div className="h-full flex flex-col items-center gap-8">
            {/* Selector */}
            <div className="flex p-1 bg-black/40 rounded-xl border border-white/10">
                <button onClick={() => { setMode('NUM'); setResult('?'); }} className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${mode==='NUM' ? 'bg-green-500 text-black' : 'text-gray-400 hover:text-white'}`}>0-100</button>
                <button onClick={() => { setMode('COIN'); setResult('?'); }} className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${mode==='COIN' ? 'bg-green-500 text-black' : 'text-gray-400 hover:text-white'}`}>Coin</button>
                <button onClick={() => { setMode('DICE'); setResult('?'); }} className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${mode==='DICE' ? 'bg-green-500 text-black' : 'text-gray-400 hover:text-white'}`}>Dice</button>
            </div>

            {/* Display Area */}
            <div className="flex-1 w-full flex items-center justify-center perspective-1000">
                <AnimatePresence mode="wait">
                    {animating ? (
                        <motion.div 
                            key="anim"
                            animate={{ rotateY: 360, rotateX: 360, scale: [1, 1.2, 1] }}
                            transition={{ duration: 0.8, repeat: Infinity }}
                            className="text-green-500"
                        >
                            {mode === 'NUM' && <Terminal size={100} />}
                            {mode === 'COIN' && <Coins size={100} />}
                            {mode === 'DICE' && <Dice5 size={100} />}
                        </motion.div>
                    ) : (
                        <motion.div 
                            key="res"
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1, rotate: [0, 10, -10, 0] }}
                            className="text-center"
                        >
                             <div className="text-8xl font-bold font-cyber text-transparent bg-clip-text bg-gradient-to-b from-white to-green-500 drop-shadow-[0_0_20px_rgba(34,197,94,0.5)]">
                                {result}
                             </div>
                             <div className="text-sm text-green-500/50 mt-4 tracking-[0.5em]">RESULT_GENERATED</div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <button 
                onClick={roll} disabled={animating}
                className="w-full max-w-sm py-4 bg-green-500 text-black font-bold rounded-xl hover:bg-green-400 transition-all shadow-[0_0_20px_rgba(34,197,94,0.3)]"
            >
                {animating ? "CALCULATING..." : "INVOKE RNG"}
            </button>
        </div>
    );
};

// --- TOOL: TIME WARP ---
const TimeWarp = () => {
    const [time, setTime] = useState(0);
    const [running, setRunning] = useState(false);
    const [laps, setLaps] = useState<number[]>([]);
    
    useEffect(() => {
        let interval: any;
        if (running) {
            interval = setInterval(() => setTime(t => t + 10), 10);
        }
        return () => clearInterval(interval);
    }, [running]);

    const format = (ms: number) => {
        const min = Math.floor(ms / 60000);
        const sec = Math.floor((ms % 60000) / 1000);
        const cent = Math.floor((ms % 1000) / 10);
        return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}:${cent.toString().padStart(2, '0')}`;
    };

    return (
        <div className="h-full flex flex-col gap-8">
             {/* Timer Display */}
             <div className="relative h-48 flex items-center justify-center bg-black/40 rounded-2xl border border-white/5 overflow-hidden">
                 <div className="absolute inset-0 flex items-center justify-center">
                     <motion.div 
                       animate={running ? { rotate: 360 } : { rotate: 0 }}
                       transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                       className="w-40 h-40 rounded-full border-2 border-dashed border-orange-500/30"
                     />
                 </div>
                 <div className="font-mono text-5xl font-bold text-orange-400 relative z-10 tabular-nums tracking-wider drop-shadow-[0_0_10px_rgba(249,115,22,0.5)]">
                     {format(time)}
                 </div>
             </div>

             {/* Controls */}
             <div className="flex justify-center gap-4">
                 <button onClick={() => setRunning(!running)} className={`w-16 h-16 rounded-full flex items-center justify-center border-2 transition-all ${running ? 'border-red-500 bg-red-500/20 text-red-500' : 'border-green-500 bg-green-500/20 text-green-500'}`}>
                     {running ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
                 </button>
                 <button onClick={() => { setRunning(false); setTime(0); setLaps([]); }} className="w-16 h-16 rounded-full flex items-center justify-center border-2 border-gray-500 text-gray-500 hover:text-white hover:border-white transition-colors">
                     <RefreshCw />
                 </button>
                 <button onClick={() => setLaps(prev => [time, ...prev])} disabled={!running} className="w-16 h-16 rounded-full flex items-center justify-center border-2 border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-black transition-colors">
                     <Save />
                 </button>
             </div>

             {/* Laps */}
             <div className="flex-1 overflow-y-auto custom-scrollbar bg-white/5 rounded-xl p-4">
                 {laps.length === 0 && <div className="text-center text-gray-600 mt-4">NO TEMPORAL MARKERS</div>}
                 {laps.map((lap, i) => (
                     <div key={i} className="flex justify-between py-2 border-b border-white/5 text-sm font-mono">
                         <span className="text-orange-500">MARKER #{laps.length - i}</span>
                         <span className="text-white">{format(lap)}</span>
                     </div>
                 ))}
             </div>
        </div>
    );
};

// --- TOOL: SYS INFO ---
const SysInfo = () => {
    const [info, setInfo] = useState<any>({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setTimeout(() => {
            setInfo({
                userAgent: navigator.userAgent,
                language: navigator.language,
                platform: navigator.platform,
                cores: navigator.hardwareConcurrency || 'Unknown',
                memory: (navigator as any).deviceMemory ? `${(navigator as any).deviceMemory} GB` : 'Unknown',
                online: navigator.onLine,
                screen: `${window.screen.width}x${window.screen.height} @ ${window.screen.colorDepth}bit`
            });
            setLoading(false);
        }, 1000);
    }, []);

    const Row = ({ label, val, icon: Icon }: any) => (
        <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5 hover:border-neon-blue/30 transition-colors group">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-black/50 rounded-lg text-gray-400 group-hover:text-neon-blue transition-colors"><Icon size={18} /></div>
                <span className="text-gray-400 text-sm">{label}</span>
            </div>
            <span className="font-mono text-sm font-bold text-white truncate max-w-[200px]">{val}</span>
        </div>
    );

    if (loading) return (
        <div className="h-full flex flex-col items-center justify-center gap-4">
            <div className="w-16 h-16 border-4 border-gray-700 border-t-neon-blue rounded-full animate-spin" />
            <div className="font-mono text-neon-blue animate-pulse">ANALYZING SYSTEM KERNEL...</div>
        </div>
    );

    return (
        <div className="h-full flex flex-col gap-6">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="p-6 bg-gradient-to-br from-green-500/20 to-transparent rounded-2xl border border-green-500/30 flex items-center gap-4">
                     <div className="p-3 bg-green-500/20 rounded-full text-green-500"><Activity /></div>
                     <div>
                         <div className="text-xs text-green-400 uppercase font-bold">System Status</div>
                         <div className="text-xl font-bold text-white">OPERATIONAL</div>
                     </div>
                 </div>
                 <div className="p-6 bg-gradient-to-br from-neon-blue/20 to-transparent rounded-2xl border border-neon-blue/30 flex items-center gap-4">
                     <div className="p-3 bg-neon-blue/20 rounded-full text-neon-blue"><Wifi /></div>
                     <div>
                         <div className="text-xs text-neon-blue uppercase font-bold">Connection</div>
                         <div className="text-xl font-bold text-white">{info.online ? 'ONLINE SECURE' : 'OFFLINE'}</div>
                     </div>
                 </div>
             </div>

             <div className="space-y-2 overflow-y-auto custom-scrollbar pr-2">
                 <Row label="Platform OS" val={info.platform} icon={Monitor} />
                 <Row label="CPU Cores" val={info.cores} icon={Cpu} />
                 <Row label="Memory Allocation" val={info.memory} icon={Zap} />
                 <Row label="Display Matrix" val={info.screen} icon={Maximize2} />
                 <Row label="Language Protocol" val={info.language} icon={Globe} />
                 <Row label="User Agent" val={info.userAgent} icon={Terminal} />
             </div>
        </div>
    );
};


// --- MAIN PAGE ---

const Tools = () => {
  const [activeTool, setActiveTool] = useState<string | null>(null);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-6xl mx-auto pb-20">
      <AnimatePresence mode="wait">
        {activeTool ? (
            <motion.div 
                key="modal"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="fixed inset-0 z-50 p-4 md:p-10 flex items-center justify-center bg-black/80 backdrop-blur-sm"
            >
                <div className="w-full max-w-5xl h-full max-h-[800px]">
                    {activeTool === 'KEY' && <ModalLayout title="Key Generator" icon={Lock} color="neon-blue" onClose={() => setActiveTool(null)}><KeyGen /></ModalLayout>}
                    {activeTool === 'MOOD' && <ModalLayout title="Mood Uplink" icon={Smile} color="neon-purple" onClose={() => setActiveTool(null)}><MoodLink /></ModalLayout>}
                    {activeTool === 'VOX' && <ModalLayout title="Vox Logger" icon={Mic} color="neon-pink" onClose={() => setActiveTool(null)}><VoxLog /></ModalLayout>}
                    {activeTool === 'RNG' && <ModalLayout title="RNG Oracle" icon={Dice5} color="green" onClose={() => setActiveTool(null)}><RngGod /></ModalLayout>}
                    {activeTool === 'TIME' && <ModalLayout title="Time Warp" icon={Hourglass} color="orange" onClose={() => setActiveTool(null)}><TimeWarp /></ModalLayout>}
                    {activeTool === 'SYS' && <ModalLayout title="System Core" icon={Cpu} color="gray" onClose={() => setActiveTool(null)}><SysInfo /></ModalLayout>}
                </div>
            </motion.div>
        ) : (
            <div className="space-y-8">
                <div className="flex flex-col md:flex-row justify-between items-end gap-4">
                    <div>
                        <h1 className="text-5xl font-bold font-cyber text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-white mb-2">
                            Arsenal
                        </h1>
                        <p className="text-gray-400">Essential micro-utilities for the digital traveler.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <ToolCard 
                        icon={Lock} title="Key Gen" color="neon-blue" desc="Secure Password Matrix"
                        onClick={() => setActiveTool('KEY')} 
                    />
                    <ToolCard 
                        icon={Smile} title="Mood Link" color="neon-purple" desc="Avatar Synchronization"
                        onClick={() => setActiveTool('MOOD')} 
                    />
                    <ToolCard 
                        icon={Mic} title="Vox Log" color="neon-pink" desc="Audio Memo Encryption"
                        onClick={() => setActiveTool('VOX')} 
                    />
                    <ToolCard 
                        icon={Dice5} title="RNG Oracle" color="green" desc="Probability Engine"
                        onClick={() => setActiveTool('RNG')} 
                    />
                    <ToolCard 
                        icon={Hourglass} title="Time Warp" color="orange" desc="Chronometer & Timer"
                        onClick={() => setActiveTool('TIME')} 
                    />
                    <ToolCard 
                        icon={Cpu} title="System Core" color="gray" desc="Hardware Diagnostics"
                        onClick={() => setActiveTool('SYS')} 
                    />
                </div>
            </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Tools;
