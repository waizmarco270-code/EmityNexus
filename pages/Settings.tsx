
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../contexts/AppContext';
import { 
  Trash, Shield, Zap, Trophy, Star, 
  Volume2, Bell, Monitor, Cpu, AlertTriangle, 
  Activity, Crosshair, Layers, Crown, Flame,
  Edit2, Check, X, User, Camera
} from 'lucide-react';

// Rank Definitions
const RANKS = [
  { level: 1, title: "Novice", xp: 0, color: "text-gray-400" },
  { level: 5, title: "Explorer", xp: 5000, color: "text-neon-blue" },
  { level: 10, title: "Architect", xp: 10000, color: "text-neon-purple" },
  { level: 20, title: "Time Lord", xp: 20000, color: "text-orange-400" },
  { level: 50, title: "Nexus God", xp: 50000, color: "text-yellow-400" },
  { level: 75, title: "Legend God", xp: 75000, color: "text-pink-500 drop-shadow-[0_0_8px_rgba(236,72,153,0.8)]" },
  { level: 90, title: "XGOD", xp: 90000, color: "text-red-500 drop-shadow-[0_0_10px_rgba(239,68,68,0.9)]" },
  { level: 100, title: "MARCO", xp: 100000, color: "text-transparent bg-clip-text bg-gradient-to-r from-white via-neon-blue to-white animate-pulse drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]" }
];

const BADGES_DEF = [
  { id: 1, title: "First Step", icon: Star, desc: "Initialize the system." },
  { id: 2, title: "On Fire", icon: Zap, desc: "Achieve a 7 Day Streak" },
  { id: 3, title: "Cartographer", icon: Layers, desc: "Create 3 Roadmaps" },
  { id: 4, title: "Deep Focus", icon: Crosshair, desc: "Use Pomodoro 10 times" },
  { id: 5, title: "Ascension", icon: Crown, desc: "Reach Level 50" },
  { id: 6, title: "Marco's Chosen", icon: Flame, desc: "Unlock the Ultimate Rank" },
];

const StatBox = ({ label, value, icon: Icon, delay }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="bg-white/5 border border-white/10 p-4 rounded-xl flex items-center gap-4 hover:border-neon-blue/50 transition-colors group"
  >
    <div className="p-3 bg-black/40 rounded-lg text-neon-blue group-hover:scale-110 transition-transform">
      <Icon size={20} />
    </div>
    <div>
      <div className="text-2xl font-bold font-cyber">{value}</div>
      <div className="text-xs text-gray-400 uppercase tracking-wider">{label}</div>
    </div>
  </motion.div>
);

const Settings = () => {
  const { user, updateUser, roadmaps, dailyTasks, resetData } = useApp();
  const [activeTab, setActiveTab] = useState<'profile' | 'system'>('profile');
  
  // Editing State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [tempName, setTempName] = useState(user.name);
  const [tempAvatar, setTempAvatar] = useState(user.avatar || '');
  
  // Mock Stats calculation
  const totalTasks = roadmaps.reduce((acc, map) => acc + map.chapters.reduce((tAcc, c) => tAcc + c.tasks.length, 0), 0) + dailyTasks.length;
  const completedTasks = roadmaps.reduce((acc, map) => acc + map.chapters.reduce((tAcc, c) => tAcc + c.tasks.filter(t=>t.completed).length, 0), 0) + dailyTasks.filter(t=>t.completed).length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const nextRank = RANKS.find(r => r.xp > user.xp) || RANKS[RANKS.length - 1];
  const currentRank = [...RANKS].reverse().find(r => r.xp <= user.xp) || RANKS[0];
  
  // Calculate progress relative to current rank bracket
  const prevRankXp = currentRank.xp;
  const nextRankXp = nextRank.xp === currentRank.xp ? currentRank.xp * 1.5 : nextRank.xp; // Fallback for max rank
  const xpProgress = ((user.xp - prevRankXp) / (nextRankXp - prevRankXp)) * 100;

  const handleSaveProfile = () => {
      if (tempName.trim()) {
          updateUser({ name: tempName, avatar: tempAvatar });
          setIsEditingProfile(false);
      }
  };

  const clearData = () => {
      if(confirm("WARNING: INITIATING SYSTEM WIPE. ALL LOCAL DATA WILL BE LOST. CONFIRM?")) {
          resetData();
          window.location.reload();
      }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="max-w-6xl mx-auto pb-20"
    >
       {/* Header Title */}
       <div className="flex items-center gap-4 mb-8">
         <div className="p-3 bg-neon-blue/10 rounded-xl border border-neon-blue text-neon-blue shadow-[0_0_15px_rgba(0,243,255,0.2)]">
            <Cpu size={32} />
         </div>
         <div>
            <h1 className="text-4xl font-bold font-cyber text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
              System Configuration
            </h1>
            <p className="text-neon-blue text-sm tracking-widest uppercase font-bold">User Profile // Gamification // Preferences</p>
         </div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN: Profile & Ranks (lg:col-span-5) */}
          <div className="lg:col-span-5 space-y-6">
             
             {/* Player Card */}
             <div className="glass-panel p-1 rounded-3xl relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-b from-neon-blue/10 to-purple-600/10 opacity-50" />
                <div className="bg-black/40 backdrop-blur-xl p-8 rounded-[20px] relative z-10 border border-white/10">
                   
                   <div className="flex flex-col items-center text-center relative">
                      {/* Quick Edit Button */}
                      <button 
                        onClick={() => { setIsEditingProfile(!isEditingProfile); setTempName(user.name); }}
                        className="absolute top-0 right-0 p-2 text-gray-500 hover:text-white transition-colors"
                      >
                        <Edit2 size={16} />
                      </button>

                      {/* Avatar */}
                      <div className="relative w-32 h-32 mb-6">
                         <motion.div 
                           animate={{ rotate: 360 }} transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                           className="absolute inset-0 rounded-full border-2 border-dashed border-neon-blue/30"
                         />
                         <motion.div 
                           animate={{ rotate: -360 }} transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                           className="absolute inset-[-8px] rounded-full border border-neon-purple/30"
                         />
                         <div className="absolute inset-2 rounded-full bg-gradient-to-br from-gray-800 to-black flex items-center justify-center overflow-hidden border-2 border-white/20">
                             {user.avatar ? (
                                 <img src={user.avatar} alt="User" className="w-full h-full object-cover" />
                             ) : (
                                 <span className="text-4xl font-bold text-white">{user.name.charAt(0)}</span>
                             )}
                         </div>
                         <div className="absolute bottom-0 right-0 bg-neon-blue text-black text-xs font-bold px-2 py-1 rounded-full border-2 border-black">
                           Lvl {user.level}
                         </div>
                      </div>

                      {isEditingProfile ? (
                          <div className="flex items-center gap-2 mb-1 w-full max-w-[200px]">
                              <input 
                                value={tempName}
                                onChange={(e) => setTempName(e.target.value)}
                                className="bg-black/50 border border-neon-blue rounded px-2 py-1 text-center text-white font-bold w-full outline-none"
                                autoFocus
                              />
                              <button onClick={handleSaveProfile} className="text-green-500 hover:text-green-400"><Check size={18} /></button>
                              <button onClick={() => setIsEditingProfile(false)} className="text-red-500 hover:text-red-400"><X size={18} /></button>
                          </div>
                      ) : (
                          <h2 className="text-3xl font-bold text-white mb-1">{user.name}</h2>
                      )}
                      
                      <p className={`${currentRank.color} font-cyber font-bold tracking-wider uppercase text-sm flex items-center gap-2 justify-center`}>
                        <Shield size={14} /> {currentRank.title}
                      </p>

                      {/* XP Bar */}
                      <div className="w-full mt-6 relative">
                         <div className="flex justify-between text-xs text-gray-400 mb-2 font-mono">
                            <span>{user.xp} XP</span>
                            <span>{nextRankXp} XP</span>
                         </div>
                         <div className="h-4 bg-gray-800 rounded-full overflow-hidden border border-white/5">
                            <motion.div 
                              initial={{ width: 0 }} animate={{ width: `${Math.min(xpProgress, 100)}%` }}
                              transition={{ duration: 1.5, ease: "easeOut" }}
                              className="h-full bg-gradient-to-r from-neon-blue via-purple-500 to-neon-pink relative"
                            >
                               <div className="absolute inset-0 bg-white/20 animate-pulse" />
                            </motion.div>
                         </div>
                         <p className="text-center text-[10px] text-gray-500 mt-2">
                            {user.level === 100 ? 'MAX LEVEL REACHED' : `${Math.round(nextRankXp - user.xp)} XP to next rank`}
                         </p>
                      </div>
                   </div>

                </div>
             </div>

             {/* Stats Grid */}
             <div className="grid grid-cols-2 gap-4">
                <StatBox label="Completed" value={completedTasks} icon={Activity} delay={0.1} />
                <StatBox label="Efficiency" value={`${completionRate}%`} icon={Zap} delay={0.2} />
                <StatBox label="Badges" value={user.unlockedBadges.length} icon={Trophy} delay={0.3} />
                <StatBox label="Level" value={user.level} icon={Star} delay={0.4} />
             </div>
          </div>

          {/* RIGHT COLUMN: Rankings & Settings (lg:col-span-7) */}
          <div className="lg:col-span-7 space-y-8">
             
             {/* Tabs */}
             <div className="flex border-b border-white/10">
                <button 
                  onClick={() => setActiveTab('profile')}
                  className={`px-6 py-3 font-cyber text-sm font-bold border-b-2 transition-colors ${activeTab === 'profile' ? 'border-neon-blue text-white' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
                >
                   PROGRESSION
                </button>
                <button 
                  onClick={() => setActiveTab('system')}
                  className={`px-6 py-3 font-cyber text-sm font-bold border-b-2 transition-colors ${activeTab === 'system' ? 'border-neon-purple text-white' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
                >
                   SYSTEM PREFS
                </button>
             </div>

             <AnimatePresence mode="wait">
                {activeTab === 'profile' ? (
                   <motion.div 
                     key="profile"
                     initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                     className="space-y-8"
                   >
                      {/* Badges Section */}
                      <div>
                         <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-300">
                            <Trophy className="text-yellow-500" size={20} /> Achievements
                         </h3>
                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {BADGES_DEF.map((badge) => {
                               const isUnlocked = user.unlockedBadges.includes(badge.id);
                               return (
                               <div 
                                 key={badge.id}
                                 className={`p-4 rounded-xl border flex items-start gap-4 transition-all ${isUnlocked ? 'bg-white/5 border-neon-blue/30' : 'bg-black/20 border-white/5 opacity-50 grayscale'}`}
                               >
                                  <div className={`p-3 rounded-lg ${isUnlocked ? 'bg-neon-blue/20 text-neon-blue shadow-[0_0_10px_rgba(0,243,255,0.3)]' : 'bg-gray-800 text-gray-500'}`}>
                                     <badge.icon size={20} />
                                  </div>
                                  <div>
                                     <h4 className={`font-bold ${isUnlocked ? 'text-white' : 'text-gray-500'}`}>{badge.title}</h4>
                                     <p className="text-xs text-gray-400 mt-1">{badge.desc}</p>
                                  </div>
                               </div>
                               );
                            })}
                         </div>
                      </div>

                      {/* Ranking Hierarchy */}
                      <div>
                         <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-300">
                            <Layers className="text-neon-purple" size={20} /> Rank Hierarchy
                         </h3>
                         <div className="space-y-2 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
                            {RANKS.map((rank) => (
                               <motion.div 
                                 key={rank.level} 
                                 initial={{ opacity: 0, y: 10 }}
                                 whileInView={{ opacity: 1, y: 0 }}
                                 viewport={{ once: true }}
                                 className={`flex items-center gap-4 p-3 rounded-lg border border-transparent transition-all group ${user.level >= rank.level ? 'hover:bg-white/5' : 'opacity-60'}`}
                               >
                                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shadow-lg ${user.level >= rank.level ? 'bg-white text-black' : 'bg-gray-800 text-gray-500'}`}>
                                     {rank.level}
                                  </div>
                                  <div className="flex-1">
                                     <div className={`font-cyber font-bold text-lg ${rank.color} ${user.level >= rank.level ? '' : 'filter grayscale'}`}>
                                        {rank.title}
                                     </div>
                                     <div className="text-xs text-gray-500 font-mono">{rank.xp.toLocaleString()} XP Required</div>
                                  </div>
                                  {user.level >= rank.level ? (
                                     <div className="text-green-500 bg-green-500/10 p-2 rounded-full">
                                        <Activity size={16} />
                                     </div>
                                  ) : (
                                     <div className="text-gray-600">
                                        <LockIcon size={16} />
                                     </div>
                                  )}
                               </motion.div>
                            ))}
                         </div>
                      </div>

                   </motion.div>
                ) : (
                   <motion.div 
                     key="system"
                     initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                     className="space-y-6"
                   >
                      {/* Identity Matrix */}
                      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-6">
                          <div className="flex items-center gap-4 mb-4">
                              <div className="p-2 bg-neon-purple/20 rounded-lg text-neon-purple"><User /></div>
                              <h4 className="font-bold text-lg">Identity Matrix</h4>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="space-y-2">
                                  <label className="text-xs text-gray-500 font-bold uppercase tracking-wider">Codename (Username)</label>
                                  <input 
                                     value={tempName}
                                     onChange={(e) => setTempName(e.target.value)}
                                     className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-neon-purple transition-all"
                                     placeholder="Enter name..."
                                  />
                              </div>
                              <div className="space-y-2">
                                  <label className="text-xs text-gray-500 font-bold uppercase tracking-wider">Avatar (Image URL)</label>
                                  <div className="relative">
                                      <input 
                                          value={tempAvatar}
                                          onChange={(e) => setTempAvatar(e.target.value)}
                                          className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-neon-purple transition-all pr-10"
                                          placeholder="https://..."
                                      />
                                      <Camera size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500" />
                                  </div>
                              </div>
                          </div>
                          
                          <div className="flex justify-end">
                               <button 
                                  onClick={handleSaveProfile}
                                  className="px-6 py-2 bg-neon-purple text-white font-bold rounded-lg hover:bg-neon-purple/80 transition-all shadow-[0_0_10px_rgba(188,19,254,0.3)] flex items-center gap-2"
                               >
                                   <Check size={16} /> UPDATE IDENTITY
                               </button>
                          </div>
                      </div>

                      {/* Settings Groups */}
                      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-6">
                         
                         <div className="flex justify-between items-center">
                            <div className="flex items-center gap-4">
                               <Monitor className="text-gray-400" />
                               <div>
                                  <h4 className="font-bold">Theme Mode</h4>
                                  <p className="text-xs text-gray-400">Visual system interface style</p>
                               </div>
                            </div>
                            <div className="flex gap-2">
                               {['Cyber', 'Dark', 'Light'].map(theme => (
                                  <button key={theme} className={`px-3 py-1 rounded text-xs border ${theme === 'Cyber' ? 'bg-neon-blue/20 border-neon-blue text-neon-blue' : 'border-white/10 hover:bg-white/5'}`}>
                                     {theme}
                                  </button>
                               ))}
                            </div>
                         </div>

                         <div className="h-[1px] bg-white/10" />

                         <div className="flex justify-between items-center">
                            <div className="flex items-center gap-4">
                               <Volume2 className="text-gray-400" />
                               <div>
                                  <h4 className="font-bold">Sound Effects</h4>
                                  <p className="text-xs text-gray-400">UI interaction feedback</p>
                               </div>
                            </div>
                            <div className="w-12 h-6 bg-neon-blue/20 rounded-full p-1 cursor-pointer border border-neon-blue/50 relative">
                               <div className="w-4 h-4 bg-neon-blue rounded-full shadow-[0_0_10px_#00f3ff] absolute right-1 top-1" />
                            </div>
                         </div>

                         <div className="h-[1px] bg-white/10" />

                         <div className="flex justify-between items-center">
                            <div className="flex items-center gap-4">
                               <Bell className="text-gray-400" />
                               <div>
                                  <h4 className="font-bold">Notifications</h4>
                                  <p className="text-xs text-gray-400">Mission reminders & alerts</p>
                               </div>
                            </div>
                             <div className="w-12 h-6 bg-neon-blue/20 rounded-full p-1 cursor-pointer border border-neon-blue/50 relative">
                               <div className="w-4 h-4 bg-neon-blue rounded-full shadow-[0_0_10px_#00f3ff] absolute right-1 top-1" />
                            </div>
                         </div>
                      </div>

                      {/* Danger Zone */}
                      <div className="border border-red-500/30 bg-red-500/5 rounded-2xl p-6">
                          <div className="flex items-start gap-4">
                             <div className="p-3 bg-red-500/10 rounded-lg text-red-500">
                                <AlertTriangle />
                             </div>
                             <div className="flex-1">
                                <h4 className="font-bold text-red-500 mb-1">Danger Zone</h4>
                                <p className="text-xs text-red-400/70 mb-4">
                                   Performing a factory reset will permanently delete all roadmaps, tasks, and progress history. This action cannot be undone by the system administrator.
                                </p>
                                <button 
                                  onClick={clearData}
                                  className="flex items-center gap-2 px-4 py-2 bg-red-500/10 border border-red-500/50 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-all font-bold text-sm"
                                >
                                   <Trash size={16} /> INITIATE FACTORY RESET
                                </button>
                             </div>
                          </div>
                      </div>

                   </motion.div>
                )}
             </AnimatePresence>

          </div>
       </div>
    </motion.div>
  );
};

// Helper component for Lock Icon inside the Settings file to avoid import errors if lucide version differs
const LockIcon = ({ size }: { size: number }) => (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
    </svg>
);

export default Settings;
