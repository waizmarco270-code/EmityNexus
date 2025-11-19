
import React, { createContext, useContext, useEffect, useState } from 'react';
import { AppState, Roadmap, DailyTask, Habit, Note, UserState } from '../types';
import { SAMPLE_ROADMAP } from '../constants';

interface AppContextType extends AppState {
  addRoadmap: (roadmap: Roadmap) => void;
  updateRoadmap: (id: string, updates: Partial<Roadmap>) => void;
  deleteRoadmap: (id: string) => void;
  
  toggleDailyTask: (id: string) => void;
  addDailyTask: (title: string, priority?: 'High' | 'Medium' | 'Low') => void;
  deleteDailyTask: (id: string) => void;
  
  addHabit: (title: string) => void;
  deleteHabit: (id: string) => void;
  completeHabit: (id: string) => void;
  
  addNote: (note: Note) => void;
  updateNote: (id: string, content: string) => void;
  deleteNote: (id: string) => void;
  
  setMascotMood: (mood: string) => void;
  mascotMood: string;

  gainXp: (amount: number) => void;
  updateUser: (updates: Partial<UserState>) => void;
  resetData: () => void;
  completeOnboarding: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Sound Effects
const playSound = (type: 'success' | 'levelUp' | 'click') => {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'success') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(500, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1000, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } else if (type === 'levelUp') {
      // Level Up Fanfare
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(400, ctx.currentTime);
      osc.frequency.setValueAtTime(600, ctx.currentTime + 0.2);
      osc.frequency.setValueAtTime(1000, ctx.currentTime + 0.4);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1);
      osc.start();
      osc.stop(ctx.currentTime + 1);
    } else if (type === 'click') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
        osc.start();
        osc.stop(ctx.currentTime + 0.05);
    }
  } catch (e) {
    // Audio context blocked or not supported
  }
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // --- INITIALIZATION ---
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>(() => {
    const saved = localStorage.getItem('nexus_roadmaps');
    return saved ? JSON.parse(saved) : [SAMPLE_ROADMAP];
  });

  const [dailyTasks, setDailyTasks] = useState<DailyTask[]>(() => {
    const saved = localStorage.getItem('nexus_daily');
    return saved ? JSON.parse(saved) : [];
  });

  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem('nexus_habits');
    return saved ? JSON.parse(saved) : [];
  });

  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem('nexus_notes');
    return saved ? JSON.parse(saved) : [];
  });

  const [user, setUser] = useState<UserState>(() => {
    const saved = localStorage.getItem('nexus_user');
    const defaultUser: UserState = { name: 'Traveler', xp: 0, level: 1, avatar: '', unlockedBadges: [1], hasOnboarded: false };
    if (saved) {
        const parsed = JSON.parse(saved);
        // Backwards compatibility check
        if (parsed.hasOnboarded === undefined) return { ...parsed, hasOnboarded: false };
        return parsed;
    }
    return defaultUser;
  });

  const [theme] = useState<'dark'|'light'|'cyber'>('cyber');
  const [mascotMood, setMascotMood] = useState('HAPPY');

  // --- PERSISTENCE ---
  useEffect(() => localStorage.setItem('nexus_roadmaps', JSON.stringify(roadmaps)), [roadmaps]);
  useEffect(() => localStorage.setItem('nexus_daily', JSON.stringify(dailyTasks)), [dailyTasks]);
  useEffect(() => localStorage.setItem('nexus_habits', JSON.stringify(habits)), [habits]);
  useEffect(() => localStorage.setItem('nexus_notes', JSON.stringify(notes)), [notes]);
  useEffect(() => localStorage.setItem('nexus_user', JSON.stringify(user)), [user]);

  // --- GAMIFICATION ENGINE ---
  const gainXp = (amount: number) => {
    setUser(prev => {
      let newXp = prev.xp + amount;
      if (newXp < 0) newXp = 0;
      
      // Simple curve: Level * 1000 to advance
      let newLevel = prev.level;
      const xpForNext = prev.level * 1000;
      
      if (newXp >= xpForNext) {
        newLevel++;
        playSound('levelUp');
        setMascotMood('EXCITED');
        setTimeout(() => setMascotMood('HAPPY'), 5000);
      } else if (amount > 0) {
        playSound('success');
      }

      // Badge Logic Integration
      const newBadges = [...prev.unlockedBadges];
      
      // Badge 2: On Fire (Streak > 7)
      const maxStreak = habits.length > 0 ? Math.max(...habits.map(h => h.streak)) : 0;
      if (maxStreak >= 7 && !newBadges.includes(2)) newBadges.push(2);

      // Badge 3: Cartographer (3 Roadmaps)
      if (roadmaps.length >= 3 && !newBadges.includes(3)) newBadges.push(3);

      // Badge 5: Ascension (Lvl 50)
      if (newLevel >= 50 && !newBadges.includes(5)) newBadges.push(5);

      return { ...prev, xp: newXp, level: newLevel, unlockedBadges: newBadges };
    });
  };

  const updateUser = (updates: Partial<UserState>) => {
    setUser(prev => ({ ...prev, ...updates }));
  };

  const completeOnboarding = () => {
      playSound('levelUp');
      updateUser({ hasOnboarded: true });
  };

  // --- ACTIONS ---

  // 1. Roadmaps
  const addRoadmap = (rm: Roadmap) => {
    setRoadmaps(prev => [rm, ...prev]);
    gainXp(250); // Bonus for creating a roadmap
  };
  
  const updateRoadmap = (id: string, updates: Partial<Roadmap>) => {
    setRoadmaps(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r));
  };
  
  const deleteRoadmap = (id: string) => {
    setRoadmaps(prev => prev.filter(r => r.id !== id));
  };

  // 2. Daily Tasks
  const addDailyTask = (title: string, priority: 'High' | 'Medium' | 'Low' = 'Medium') => {
    setDailyTasks(prev => [...prev, { id: Date.now().toString(), title, completed: false, priority }]);
  };
  
  const toggleDailyTask = (id: string) => {
    setDailyTasks(prev => {
      const task = prev.find(t => t.id === id);
      if (task) {
        // If we are completing it now (was false), gain XP. If unchecking, lose XP.
        if (!task.completed) gainXp(50); 
        else gainXp(-50);
      }
      return prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    });
  };
  
  const deleteDailyTask = (id: string) => {
    setDailyTasks(prev => prev.filter(t => t.id !== id));
  };

  // 3. Habits
  const addHabit = (title: string) => {
    setHabits(prev => [...prev, { id: Date.now().toString(), title, streak: 0, completedToday: false, history: [] }]);
  };
  
  const deleteHabit = (id: string) => {
    setHabits(prev => prev.filter(h => h.id !== id));
  };
  
  const completeHabit = (id: string) => {
    setHabits(prev => prev.map(h => {
      if (h.id === id && !h.completedToday) {
        gainXp(100);
        return { ...h, streak: h.streak + 1, completedToday: true, history: [...h.history, new Date().toISOString()] };
      }
      return h;
    }));
  };

  // 4. Notes
  const addNote = (note: Note) => setNotes(prev => [note, ...prev]);
  const updateNote = (id: string, content: string) => {
      setNotes(prev => prev.map(n => n.id === id ? {...n, content, updatedAt: new Date().toISOString()} : n));
  }
  const deleteNote = (id: string) => {
      setNotes(prev => prev.filter(n => n.id !== id));
  }

  const resetData = () => {
    localStorage.clear();
    setRoadmaps([]);
    setDailyTasks([]);
    setHabits([]);
    setNotes([]);
    setUser({ name: 'Traveler', xp: 0, level: 1, avatar: '', unlockedBadges: [1], hasOnboarded: false });
  };

  return (
    <AppContext.Provider value={{
      user, roadmaps, dailyTasks, habits, notes, theme, mascotMood,
      addRoadmap, updateRoadmap, deleteRoadmap,
      addDailyTask, toggleDailyTask, deleteDailyTask,
      addHabit, completeHabit, deleteHabit,
      addNote, updateNote, deleteNote, setMascotMood,
      gainXp, updateUser, resetData, completeOnboarding
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
