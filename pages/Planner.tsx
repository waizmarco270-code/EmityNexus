
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../contexts/AppContext';
import { 
  Play, Pause, RotateCcw, Check, Plus, Trash2, 
  Zap, Flame, Volume2, VolumeX, Maximize, Minimize,
  Calendar, Clock, Target, Battery, Activity
} from 'lucide-react';

// --- CONFIGURATION ---
const TIMER_MODES = {
  FOCUS: { time: 25 * 60, label: 'DEEP FOCUS', color: '#00f3ff', glow: '0 0 20px rgba(0,243,255,0.6)' },
  SHORT: { time: 5 * 60, label: 'RECHARGE', color: '#bc13fe', glow: '0 0 20px rgba(188,19,254,0.6)' },
  LONG: { time: 15 * 60, label: 'SYSTEM RESET', color: '#ff00ff', glow: '0 0 20px rgba(255,0,255,0.6)' }
};

const SOUNDS = [
  { id: 'none', label: 'Mute', url: '' },
  { id: 'rain', label: 'Neon Rain', url: 'https://actions.google.com/sounds/v1/weather/rain_heavy_loud.ogg' },
  { id: 'white', label: 'Static', url: 'https://actions.google.com/sounds/v1/ambiences/industrial_hum.ogg' },
];

// --- COMPONENTS ---

const PriorityBadge = ({ level }: { level: string }) => {
  const colors = {
    High: 'text-red-500 bg-red-500/10 border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.2)]',
    Medium: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20 shadow-[0_0_10px_rgba(234,179,8,0.2)]',
    Low: 'text-green-500 bg-green-500/10 border-green-500/20 shadow-[0_0_10px_rgba(34,197,94,0.2)]'
  };
  const c = colors[level as keyof typeof colors] || colors.Medium;
  
  return (
    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border ${c} backdrop-blur-md transition-all group-hover:scale-105`}>
      <div className={`w-1.5 h-1.5 rounded-full ${c.split(' ')[0].replace('text', 'bg')} animate-pulse`} />
      <span className="text-[10px] font-bold uppercase tracking-widest font-cyber">{level}</span>
    </div>
  );
};

const Planner = () => {
  const { dailyTasks, addDailyTask, toggleDailyTask, deleteDailyTask, habits, addHabit, completeHabit, deleteHabit, gainXp } = useApp();
  
  // --- STATE ---
  const [newTask, setNewTask] = useState('');
  const [newHabit, setNewHabit] = useState('');
  const [taskPriority, setTaskPriority] = useState<'High'|'Medium'|'Low'>('Medium');
  
  // Timer State
  const [timeLeft, setTimeLeft] = useState(TIMER_MODES.FOCUS.time);
  const [timerMode, setTimerMode] = useState<'FOCUS'|'SHORT'|'LONG'>('FOCUS');
  const [isRunning, setIsRunning] = useState(false);
  const [focusMode, setFocusMode] = useState(false); // Full screen overlay
  const [audioUrl, setAudioUrl] = useState('');
  const [volume, setVolume] = useState(0.5);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  // Energy State
  const [energyLevel, setEnergyLevel] = useState(80);

  // --- EFFECTS ---
  useEffect(() => {
    let interval: any;
    if (isRunning && timeLeft > 0) {
        interval = setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (timeLeft === 0 && isRunning) {
        setIsRunning(false);
        new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg').play().catch(()=>{});
        if (timerMode === 'FOCUS') gainXp(100); // Reward for finishing timer
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft]);

  // Audio Player Logic
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      if (isRunning && audioUrl) {
        audioRef.current.play().catch(() => {});
      } else {
        audioRef.current.pause();
      }
    }
  }, [isRunning, audioUrl, volume]);

  // --- ACTIONS ---
  const formatTime = (seconds: number) => {
      const m = Math.floor(seconds / 60);
      const s = seconds % 60;
      return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const toggleTimer = () => setIsRunning(!isRunning);
  
  const switchMode = (mode: 'FOCUS'|'SHORT'|'LONG') => {
    setIsRunning(false);
    setTimerMode(mode);
    setTimeLeft(TIMER_MODES[mode].time);
  };

  const handleAddTask = () => {
    if (newTask.trim()) {
      addDailyTask(newTask, taskPriority);
      setNewTask('');
      gainXp(10); // Small XP for planning
    }
  };

  const currentModeConfig = TIMER_MODES[timerMode];
  const progress = (timeLeft / currentModeConfig.time) * 100;

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} 
      className="max-w-7xl mx-auto h-full relative pb-20"
    >
      {/* AUDIO ELEMENT */}
      <audio ref={audioRef} src={audioUrl} loop />

      {/* FOCUS OVERLAY */}
      <AnimatePresence>
        {focusMode && (
          <motion.div 
            initial={{ opacity: 0, scale: 1.1 }} 
            animate={{ opacity: 1, scale: 1 }} 
            exit={{ opacity: 0, scale: 1.1 }}
            className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center"
          >
             <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-neon-blue/10 to-transparent opacity-50 animate-pulse-slow"></div>
             
             <motion.div 
               animate={{ scale: isRunning ? [1, 1.02, 1] : 1 }}
               transition={{ duration: 2, repeat: Infinity }}
               className="relative z-10 flex flex-col items-center"
             >
                <div className="text-[12rem] font-cyber font-bold text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-600 leading-none tabular-nums tracking-tighter drop-shadow-[0_0_30px_rgba(255,255,255,0.2)]">
                  {formatTime(timeLeft)}
                </div>
                <div className="text-2xl font-bold tracking-[1em] text-neon-blue uppercase mt-4">{currentModeConfig.label}</div>
             </motion.div>

             <div className="absolute bottom-20 flex gap-8 z-20">
                <button onClick={toggleTimer} className="p-6 rounded-full bg-white text-black hover:scale-110 transition-transform">
                   {isRunning ? <Pause size={48} /> : <Play size={48} />}
                </button>
                <button onClick={() => setFocusMode(false)} className="p-6 rounded-full bg-gray-800 border border-white/10 text-white hover:scale-110 transition-transform group">
                   <Minimize size={48} className="group-hover:text-neon-blue" />
                </button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COL: HEADER & TASKS (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
           
           {/* Energy & Date Header */}
           <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-20">
                <Activity size={64} />
              </div>
              <div>
                <h2 className="text-3xl font-bold font-cyber text-white">{new Date().toLocaleDateString(undefined, { weekday: 'long' })}</h2>
                <p className="text-neon-blue text-sm uppercase tracking-widest">{new Date().toLocaleDateString(undefined, { month: 'long', day: 'numeric' })} // PROTOCOL ACTIVE</p>
              </div>
              
              <div className="mt-2">
                 <div className="flex justify-between text-xs font-bold text-gray-400 mb-2">
                    <span>NEURAL ALIGNMENT</span>
                    <span>{energyLevel}% CHARGED</span>
                 </div>
                 <input 
                   type="range" min="0" max="100" value={energyLevel} onChange={(e) => setEnergyLevel(Number(e.target.value))}
                   className="w-full h-2 bg-gray-700 rounded-full appearance-none cursor-pointer accent-neon-blue"
                 />
              </div>
           </div>

           {/* Task List */}
           <div className="glass-panel p-6 rounded-2xl flex-1 min-h-[500px] flex flex-col">
              <div className="flex justify-between items-center mb-6">
                 <h3 className="text-xl font-bold flex items-center gap-2">
                    <Target className="text-neon-pink" /> Mission Control
                 </h3>
                 <span className="text-xs bg-white/10 px-2 py-1 rounded">{dailyTasks.filter(t=>!t.completed).length} Pending</span>
              </div>

              {/* Add Task Control Panel */}
              <div className="bg-black/20 border border-white/5 rounded-2xl p-4 mb-6 relative overflow-hidden group">
                {/* Background Grid Effect */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808005_1px,transparent_1px),linear-gradient(to_bottom,#80808005_1px,transparent_1px)] bg-[size:14px_14px] pointer-events-none" />
                
                <div className="relative z-10 space-y-4">
                    <div className="flex gap-2 items-center">
                        <div className="flex-1 relative">
                            <input 
                                value={newTask} onChange={e => setNewTask(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleAddTask()}
                                placeholder="Enter new mission directive..."
                                className="w-full bg-black/50 border border-white/10 rounded-xl pl-4 pr-4 py-3 focus:border-neon-blue focus:shadow-[0_0_15px_rgba(0,243,255,0.1)] outline-none text-sm text-white placeholder:text-gray-600 transition-all"
                            />
                        </div>
                        <button 
                            onClick={handleAddTask} 
                            className="bg-neon-blue hover:bg-white text-black p-3.5 rounded-xl transition-all shadow-[0_0_15px_rgba(0,243,255,0.3)] hover:scale-105 active:scale-95"
                        >
                            <Plus size={20} strokeWidth={3} />
                        </button>
                    </div>

                    {/* Priority Selectors - Cyber Style */}
                    <div className="flex items-center gap-3">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Priority Level:</span>
                        <div className="flex gap-2">
                            {['High', 'Medium', 'Low'].map(p => {
                                const isActive = taskPriority === p;
                                const activeColor = p === 'High' ? 'bg-red-500 shadow-red-500/50' : p === 'Medium' ? 'bg-yellow-500 shadow-yellow-500/50' : 'bg-green-500 shadow-green-500/50';
                                const activeText = 'text-black';
                                const inactive = 'bg-white/5 text-gray-500 border border-white/5 hover:bg-white/10';
                                
                                return (
                                    <button 
                                        key={p} 
                                        onClick={() => setTaskPriority(p as any)}
                                        className={`
                                            px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-2
                                            ${isActive ? `${activeColor} ${activeText} shadow-lg scale-105` : inactive}
                                        `}
                                    >
                                        <div className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-black' : p === 'High' ? 'bg-red-500' : p === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'}`} />
                                        {p}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
              </div>

              {/* Tasks */}
              <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-2">
                 <AnimatePresence mode="popLayout">
                    {dailyTasks.sort((a,b) => Number(a.completed) - Number(b.completed)).map(task => (
                       <motion.div 
                         layout
                         initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                         key={task.id}
                         className={`group p-3 rounded-xl border flex items-center gap-3 transition-all ${task.completed ? 'bg-white/5 border-transparent opacity-50' : 'bg-black/20 border-white/5 hover:border-neon-blue/30 hover:bg-black/40'}`}
                       >
                          <button 
                            onClick={() => toggleDailyTask(task.id)}
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${task.completed ? 'bg-neon-blue border-neon-blue' : 'border-gray-600 group-hover:border-neon-blue'}`}
                          >
                             {task.completed && <Check size={14} className="text-black" />}
                          </button>
                          
                          <div className="flex-1">
                             <div className={`font-medium text-sm ${task.completed ? 'line-through text-gray-500' : 'text-gray-200'}`}>{task.title}</div>
                          </div>

                          <PriorityBadge level={task.priority} />

                          <button onClick={() => deleteDailyTask(task.id)} className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-500 transition-all">
                             <Trash2 size={16} />
                          </button>
                       </motion.div>
                    ))}
                 </AnimatePresence>
                 {dailyTasks.length === 0 && (
                    <div className="text-center py-10 opacity-30">
                       <Target size={48} className="mx-auto mb-2" />
                       <p>No active directives</p>
                    </div>
                 )}
              </div>
           </div>

        </div>

        {/* CENTER COL: CHRONOSPHERE (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
           
           {/* Main Timer Card */}
           <div className="glass-panel p-8 rounded-[40px] flex-1 flex flex-col items-center justify-between relative overflow-hidden border-t border-white/10">
              {/* Ambient Glow */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-gray-900 via-gray-900 to-black z-0" />
              <motion.div 
                animate={{ opacity: [0.1, 0.3, 0.1] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute inset-0 bg-gradient-to-b from-transparent via-neon-blue/5 to-transparent z-0 pointer-events-none"
              />
              
              {/* Mode Selectors */}
              <div className="flex gap-2 z-10 bg-black/60 backdrop-blur-xl p-1.5 rounded-full border border-white/10 shadow-lg">
                 {Object.keys(TIMER_MODES).map((m) => (
                    <button 
                      key={m}
                      onClick={() => switchMode(m as any)}
                      className={`px-5 py-2 rounded-full text-[10px] font-bold tracking-wider transition-all ${timerMode === m ? 'bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.3)] scale-105' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                    >
                       {m}
                    </button>
                 ))}
              </div>

              {/* The Chronosphere */}
              <div className="relative w-80 h-80 flex items-center justify-center z-10 my-6">
                 {/* Pulsing Rings */}
                 {isRunning && (
                     <div className="absolute inset-0 rounded-full border border-white/10 animate-ping opacity-20" style={{ animationDuration: '2s' }} />
                 )}
                 
                 <svg className="absolute inset-0 w-full h-full -rotate-90 drop-shadow-2xl" viewBox="0 0 256 256">
                    {/* Track */}
                    <circle cx="128" cy="128" r="115" stroke="#1f2937" strokeWidth="6" fill="none" className="opacity-30" />
                    
                    {/* Progress */}
                    <motion.circle 
                      cx="128" cy="128" r="115" 
                      stroke={currentModeConfig.color}
                      strokeWidth="8" fill="none"
                      strokeDasharray="722" // 2 * PI * 115
                      animate={{ strokeDashoffset: 722 - (722 * progress) / 100 }}
                      transition={{ duration: 1, ease: "linear" }}
                      strokeLinecap="round"
                      style={{ filter: `drop-shadow(${currentModeConfig.glow})` }}
                    />
                 </svg>
                 
                 <div className="text-center z-20 flex flex-col items-center">
                    <motion.div 
                      key={timeLeft}
                      initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                      className="text-7xl font-bold font-cyber tabular-nums tracking-tighter text-white relative"
                      style={{ textShadow: '0 0 20px rgba(255,255,255,0.3)' }}
                    >
                       {formatTime(timeLeft)}
                    </motion.div>
                    <motion.div 
                        initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                        className="text-xs font-bold tracking-[0.4em] uppercase mt-4 px-3 py-1 rounded-full bg-black/40 border border-white/10 backdrop-blur-md"
                        style={{ color: currentModeConfig.color, boxShadow: `0 0 10px ${currentModeConfig.color}20` }}
                    >
                        {currentModeConfig.label}
                    </motion.div>
                 </div>
              </div>

              {/* Controls */}
              <div className="flex flex-col items-center gap-8 w-full z-10 px-4">
                 <div className="flex items-center justify-center gap-8 w-full">
                    <button 
                        onClick={() => { setIsRunning(false); setTimeLeft(currentModeConfig.time); }} 
                        className="w-14 h-14 rounded-full bg-gray-800/50 border border-white/10 text-gray-400 hover:text-white hover:bg-gray-700 hover:border-white/30 transition-all flex items-center justify-center group"
                    >
                       <RotateCcw size={20} className="group-hover:-rotate-180 transition-transform duration-500" />
                    </button>
                    
                    <button 
                      onClick={toggleTimer}
                      className="w-24 h-24 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95 relative group"
                      style={{ 
                          backgroundColor: isRunning ? 'white' : currentModeConfig.color,
                          boxShadow: isRunning ? '0 0 40px rgba(255,255,255,0.3)' : currentModeConfig.glow 
                      }}
                    >
                       {isRunning ? (
                           <Pause size={36} fill="black" className="text-black" />
                       ) : (
                           <Play size={36} fill="black" className="text-black ml-1" />
                       )}
                    </button>
                    
                    <button 
                        onClick={() => setFocusMode(true)} 
                        className="w-14 h-14 rounded-full bg-gray-800/50 border border-white/10 text-gray-400 hover:text-white hover:bg-gray-700 hover:border-white/30 transition-all flex items-center justify-center"
                    >
                       <Maximize size={20} />
                    </button>
                 </div>

                 {/* Sound Board */}
                 <div className="w-full bg-black/40 rounded-2xl p-4 border border-white/5 backdrop-blur-md">
                     <div className="flex items-center justify-between mb-4 px-1">
                        <span className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-2 tracking-wider">
                           <Volume2 size={14} className="text-neon-blue" /> Audio Environment
                        </span>
                        <div className="flex items-center gap-2">
                             <VolumeX size={12} className="text-gray-600" />
                             <input 
                               type="range" min="0" max="1" step="0.1" value={volume} onChange={e => setVolume(Number(e.target.value))}
                               className="w-20 h-1 bg-gray-800 rounded-full accent-white cursor-pointer"
                             />
                             <Volume2 size={12} className="text-white" />
                        </div>
                     </div>
                     <div className="grid grid-cols-3 gap-2">
                        {SOUNDS.map(s => (
                           <button 
                             key={s.id}
                             onClick={() => setAudioUrl(s.url)}
                             className={`py-3 rounded-xl text-[10px] font-bold uppercase transition-all border ${audioUrl === s.url ? 'bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.2)]' : 'bg-white/5 border-transparent text-gray-500 hover:bg-white/10 hover:text-white'}`}
                           >
                              {s.label}
                           </button>
                        ))}
                     </div>
                 </div>
              </div>

           </div>

        </div>

        {/* RIGHT COL: HABITS (3 cols) */}
        <div className="lg:col-span-3 space-y-6">
            
            <div className="glass-panel p-6 rounded-2xl h-full flex flex-col">
                <div className="flex justify-between items-center mb-6">
                   <h3 className="text-xl font-bold flex items-center gap-2">
                      <Flame className="text-orange-500" /> Habit Matrix
                   </h3>
                   <button onClick={() => { if(newHabit) { addHabit(newHabit); setNewHabit(''); }}} className="p-2 bg-white/10 rounded-lg hover:bg-white/20">
                      <Plus size={16} />
                   </button>
                </div>

                <div className="mb-4">
                   <input 
                     value={newHabit} onChange={e => setNewHabit(e.target.value)}
                     onKeyDown={e => e.key==='Enter' && newHabit && (addHabit(newHabit), setNewHabit(''))}
                     placeholder="New protocol..."
                     className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-orange-500 outline-none"
                   />
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-1">
                   {habits.map(habit => (
                      <motion.div 
                        layout
                        key={habit.id}
                        className="bg-black/20 border border-white/5 rounded-xl p-3 group hover:border-white/20 transition-all"
                      >
                         <div className="flex justify-between items-start mb-2">
                            <h4 className="font-bold text-sm text-gray-200">{habit.title}</h4>
                            <button onClick={() => deleteHabit(habit.id)} className="text-gray-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                               <Trash2 size={12} />
                            </button>
                         </div>
                         
                         <div className="flex justify-between items-end">
                            <div className="flex items-center gap-1 text-xs font-mono text-orange-400">
                               <Flame size={12} fill="currentColor" />
                               <span>{habit.streak} DAYS</span>
                            </div>
                            
                            <button 
                              disabled={habit.completedToday}
                              onClick={() => completeHabit(habit.id)}
                              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${habit.completedToday ? 'bg-orange-500 text-black shadow-[0_0_10px_rgba(249,115,22,0.4)]' : 'bg-gray-800 text-gray-500 hover:bg-orange-500/20 hover:text-orange-500'}`}
                            >
                               <Check size={16} />
                            </button>
                         </div>

                         {/* Mini Heatmap Visualization */}
                         <div className="flex gap-[2px] mt-3 justify-end">
                            {[...Array(7)].map((_, i) => {
                               const d = new Date();
                               d.setDate(d.getDate() - (6-i));
                               const dateStr = d.toISOString().split('T')[0];
                               // Mock check for history - in real app parse dates properly
                               const isDone = habit.history.some(h => h.startsWith(dateStr));
                               return (
                                 <div 
                                   key={i} 
                                   className={`w-full h-1 rounded-full ${isDone ? 'bg-orange-500' : 'bg-gray-800'}`} 
                                 />
                               );
                            })}
                         </div>
                      </motion.div>
                   ))}
                   {habits.length === 0 && (
                      <div className="text-center py-10 opacity-30">
                         <Flame size={48} className="mx-auto mb-2" />
                         <p>No active protocols</p>
                      </div>
                   )}
                </div>
            </div>

        </div>

      </div>
    </motion.div>
  );
};

export default Planner;
