
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../contexts/AppContext';
import Mascot from '../components/Mascot';
import { Clock, CloudSun, Flame, Trophy } from 'lucide-react';

const Dashboard = () => {
  const { user, roadmaps, habits, dailyTasks, mascotMood } = useApp();
  const [time, setTime] = useState(new Date());
  const [weather, setWeather] = useState<number | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    // Mock weather fetch
    fetch('https://api.open-meteo.com/v1/forecast?latitude=40.71&longitude=-74.01&current=temperature_2m')
      .then(res => res.json())
      .then(data => setWeather(data.current.temperature_2m))
      .catch(() => setWeather(22)); // fallback
    return () => clearInterval(timer);
  }, []);

  const activeRoadmap = roadmaps[0];
  const completedTasks = dailyTasks.filter(t => t.completed).length;
  const totalTasks = dailyTasks.length;
  const progress = totalTasks === 0 ? 0 : (completedTasks / totalTasks) * 100;

  // Calculate dynamic streak based on highest habit streak
  const currentStreak = habits.length > 0 ? Math.max(...habits.map(h => h.streak)) : 0;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} 
      className="max-w-6xl mx-auto space-y-8"
    >
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-6">
        <div>
          <h1 className="text-5xl font-bold font-cyber mb-2 bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
            Good {time.getHours() < 12 ? 'Morning' : time.getHours() < 18 ? 'Afternoon' : 'Evening'},
          </h1>
          <h2 className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-purple neon-text">
            {user.name}
          </h2>
        </div>
        <div className="flex items-center gap-4 glass-panel p-4 rounded-2xl">
           <div className="text-right">
             <div className="text-3xl font-cyber font-bold">{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
             <div className="text-sm text-gray-400">{time.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric'})}</div>
           </div>
           <div className="h-10 w-[1px] bg-white/20"></div>
           <div className="flex flex-col items-center">
              <CloudSun className="text-yellow-400" />
              <span className="text-lg font-bold">{weather !== null ? `${Math.round(weather)}°` : '--'}</span>
           </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full">
        
        {/* Left Col: Mascot & Streak */}
        <div className="md:col-span-1 space-y-6">
           <motion.div 
             whileHover={{ scale: 1.02 }}
             className="glass-panel rounded-3xl p-8 flex flex-col items-center justify-center min-h-[300px] relative overflow-hidden"
           >
              <div className="absolute top-0 right-0 p-4 opacity-50">
                 <div className="bg-white/10 px-3 py-1 rounded-full text-xs border border-white/10">Level {user.level}</div>
              </div>
              <Mascot mood={mascotMood} size={140} />
              <div className="mt-6 text-center">
                <p className="text-gray-300 italic">"Focus is the key to the future."</p>
              </div>
           </motion.div>

           <div className="glass-panel rounded-2xl p-6 flex justify-between items-center border-l-4 border-neon-purple">
              <div className="flex items-center gap-3">
                 <div className="p-3 bg-neon-purple/20 rounded-full text-neon-purple">
                   <Flame />
                 </div>
                 <div>
                   <h3 className="font-bold">Daily Streak</h3>
                   <p className="text-xs text-gray-400">Keep the fire burning!</p>
                 </div>
              </div>
              <span className="text-3xl font-bold font-cyber">{currentStreak}</span>
           </div>
        </div>

        {/* Middle Col: Roadmap Status */}
        <div className="md:col-span-2 flex flex-col gap-6">
           <motion.div 
             className="glass-panel rounded-3xl p-8 flex-1 relative overflow-hidden group"
             whileHover={{ y: -5 }}
           >
              <div className="absolute inset-0 bg-gradient-to-r from-neon-blue/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-gray-400 uppercase text-sm tracking-widest font-bold mb-1">Active Roadmap</h3>
                  <h2 className="text-3xl font-bold text-white">{activeRoadmap?.title || "No Active Roadmap"}</h2>
                </div>
                <div className="p-3 bg-neon-blue/20 rounded-full text-neon-blue animate-pulse-slow">
                  <Trophy />
                </div>
              </div>

              {activeRoadmap && (
                <>
                  <div className="space-y-4 mb-6">
                     {activeRoadmap.chapters.slice(0, 2).map(chap => (
                       <div key={chap.id} className="flex items-center gap-4">
                          <div className={`w-3 h-3 rounded-full ${chap.tasks.every(t => t.completed) ? 'bg-neon-blue shadow-[0_0_10px_#00f3ff]' : 'bg-gray-600'}`} />
                          <span className={chap.tasks.every(t => t.completed) ? 'text-white line-through decoration-neon-blue' : 'text-gray-300'}>{chap.title}</span>
                       </div>
                     ))}
                  </div>

                  <div className="mt-auto">
                    <div className="flex justify-between text-sm mb-2">
                      <span>Progress</span>
                      <span className="font-cyber">{Math.round(activeRoadmap.progress)}%</span>
                    </div>
                    <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }} 
                        animate={{ width: `${activeRoadmap.progress}%` }} 
                        className="h-full bg-gradient-to-r from-neon-blue to-neon-purple shadow-[0_0_15px_rgba(188,19,254,0.5)]"
                      />
                    </div>
                  </div>
                </>
              )}
           </motion.div>

           <div className="grid grid-cols-2 gap-6">
              <div className="glass-panel p-6 rounded-2xl">
                 <div className="flex justify-between items-center mb-4">
                   <h3 className="font-bold">Today's Tasks</h3>
                   <span className="text-xs bg-white/10 px-2 py-1 rounded">{completedTasks}/{totalTasks}</span>
                 </div>
                 <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }} 
                      animate={{ width: `${progress}%` }} 
                      className="h-full bg-neon-blue"
                    />
                 </div>
              </div>

              <div className="glass-panel p-6 rounded-2xl">
                 <div className="flex justify-between items-center mb-2">
                   <h3 className="font-bold">Habits</h3>
                   <Clock size={16} className="text-neon-pink" />
                 </div>
                 <div className="flex gap-1">
                   {habits.slice(0, 5).map(h => (
                     <div key={h.id} title={h.title} className={`h-8 w-full rounded-md ${h.completedToday ? 'bg-neon-pink shadow-[0_0_8px_#ff00ff]' : 'bg-gray-800'}`} />
                   ))}
                   {habits.length === 0 && <span className="text-xs text-gray-500">No habits yet</span>}
                 </div>
              </div>
           </div>
        </div>

      </div>
    </motion.div>
  );
};

export default Dashboard;
