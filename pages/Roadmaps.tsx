
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'framer-motion';
import { useApp } from '../contexts/AppContext';
import { CATEGORY_ICONS } from '../constants';
import { 
  Plus, Trash2, Sparkles, ChevronRight, CheckCircle, Circle, 
  Edit2, ChevronDown, Save, X, Filter, FileText,
  Layout, GitGraph, Map as MapIcon, Trophy, Zap, Target,
  Cpu, Keyboard, AlertTriangle, Lock, Shield, Award, Play,
  Calendar, Hash, Star, ArrowUp
} from 'lucide-react';
import { generateRoadmapAI } from '../services/geminiService';
import { Roadmap, Task, Subtask, Chapter } from '../types';

// --- Shared Logic Hook ---
const useTaskOperations = (roadmapId: string, chapterId: string, task: Task) => {
  const { updateRoadmap, roadmaps, gainXp } = useApp();

  const getRoadmap = () => roadmaps.find(r => r.id === roadmapId);

  const handleToggleTask = () => {
      const map = getRoadmap();
      if (!map) return;

      // Gamification: Award XP
      if (!task.completed) {
          gainXp(150);
      } else {
          gainXp(-150); // Revoke XP if unchecked
      }

      const newChapters = map.chapters.map(c => {
          if (c.id !== chapterId) return c;
          return {
              ...c,
              tasks: c.tasks.map(t => t.id === task.id ? { ...t, completed: !t.completed } : t)
          };
      });
      
      recalculateProgress(roadmapId, newChapters);
  };

  const updateSubtasks = (newSubtasks: Subtask[]) => {
      const map = getRoadmap();
      if (!map) return;

      const newChapters = map.chapters.map(c => {
          if (c.id !== chapterId) return c;
          return {
              ...c,
              tasks: c.tasks.map(t => t.id === task.id ? { ...t, subtasks: newSubtasks } : t)
          };
      });
      updateRoadmap(roadmapId, { chapters: newChapters });
  };

  const recalculateProgress = (rid: string, chapters: Chapter[]) => {
      let total = 0;
      let completed = 0;
      chapters.forEach(c => {
          c.tasks.forEach(t => {
              total++;
              if (t.completed) completed++;
          });
      });
      updateRoadmap(rid, { 
        chapters, 
        progress: total === 0 ? 0 : (completed / total) * 100 
      });
  };

  return { handleToggleTask, updateSubtasks };
};

// --- Delete Confirmation Modal ---
const DeleteProtocolModal = ({ isOpen, onClose, onConfirm, roadmapTitle }: { isOpen: boolean, onClose: () => void, onConfirm: () => void, roadmapTitle: string }) => {
  const [input, setInput] = useState('');
  const phrase = "delete this roadmap";

  useEffect(() => {
    if (isOpen) setInput('');
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-gray-900 border border-red-500/30 p-6 rounded-2xl max-w-md w-full shadow-[0_0_50px_rgba(239,68,68,0.2)] relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent" />
        
        <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2 font-cyber">
          <AlertTriangle className="text-red-500" /> SECURITY PROTOCOL
        </h2>
        <p className="text-gray-400 text-sm mb-6">
          You are initiating a termination sequence for protocol <span className="text-white font-bold">"{roadmapTitle}"</span>. 
          <br/><br/>
          This action will permanently wipe all associated tasks, progress, and XP data from the neural core. This cannot be undone.
        </p>
        
        <label className="text-[10px] font-bold text-red-400 uppercase mb-2 block tracking-widest">
          Type "{phrase}" to authorize:
        </label>
        <input 
          className="w-full bg-black border border-red-500/30 rounded-lg p-3 text-sm text-white outline-none focus:border-red-500 transition-all placeholder:text-gray-800 font-mono shadow-[inset_0_0_10px_rgba(0,0,0,0.5)]"
          placeholder={phrase}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          autoFocus
        />
        
        <div className="flex justify-end gap-3 mt-8">
          <button 
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-bold text-gray-400 hover:text-white hover:bg-white/5 transition-colors uppercase tracking-wider"
          >
            Abort
          </button>
          <button 
            onClick={() => {
                if (input === phrase) onConfirm();
            }}
            disabled={input !== phrase}
            className={`px-6 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 uppercase tracking-wider ${input === phrase ? 'bg-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.5)] hover:bg-red-600' : 'bg-white/5 text-gray-600 cursor-not-allowed border border-white/5'}`}
          >
            <Trash2 size={14} /> TERMINATE
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// --- Subtask Component ---
const SubtaskList: React.FC<{ 
  subtasks: Subtask[], 
  onUpdate: (s: Subtask[]) => void 
}> = ({ subtasks, onUpdate }) => {
  const [newSubtask, setNewSubtask] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editVal, setEditVal] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const add = () => {
    if(!newSubtask.trim()) return;
    onUpdate([...subtasks, { id: Date.now().toString(), title: newSubtask, completed: false }]);
    setNewSubtask('');
    setIsAdding(true); // Keep input open
  };

  const toggle = (id: string) => {
    onUpdate(subtasks.map(s => s.id === id ? { ...s, completed: !s.completed } : s));
  };

  const remove = (id: string) => {
    onUpdate(subtasks.filter(s => s.id !== id));
  };

  const startEdit = (s: Subtask) => {
    setEditingId(s.id);
    setEditVal(s.title);
  };

  const saveEdit = () => {
    if(editingId && editVal.trim()) {
      onUpdate(subtasks.map(s => s.id === editingId ? { ...s, title: editVal } : s));
    }
    setEditingId(null);
  };

  return (
    <div className="pl-2 mt-2 space-y-2 border-l-2 border-white/5 ml-1">
      {subtasks.map(s => (
        <motion.div 
            layout
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            key={s.id} 
            className="flex items-center gap-3 group text-sm pl-2"
        >
          <motion.button 
            whileTap={{ scale: 0.8 }}
            onClick={() => toggle(s.id)} 
            className={`relative flex-shrink-0 w-4 h-4 rounded border flex items-center justify-center transition-colors duration-300 ${s.completed ? 'bg-neon-purple border-neon-purple shadow-[0_0_10px_#bc13fe]' : 'border-gray-600 hover:border-white bg-black/40'}`}
          >
             <AnimatePresence>
                {s.completed && (
                   <motion.div 
                     initial={{ scale: 0, rotate: -90 }} 
                     animate={{ scale: 1, rotate: 0 }} 
                     exit={{ scale: 0 }}
                     transition={{ type: "spring", stiffness: 400, damping: 15 }}
                   >
                      <CheckCircle size={12} className="text-white" strokeWidth={3} />
                   </motion.div>
                )}
             </AnimatePresence>
          </motion.button>
          
          {editingId === s.id ? (
             <div className="flex-1 flex gap-1">
               <input autoFocus className="flex-1 bg-black/50 border border-neon-purple rounded px-1 text-xs text-white" value={editVal} onChange={e=>setEditVal(e.target.value)} onKeyDown={e=>e.key==='Enter'&&saveEdit()} />
               <button onClick={saveEdit}><Save size={12} className="text-neon-blue"/></button>
             </div>
          ) : (
             <motion.span 
                animate={{ 
                    color: s.completed ? '#6b7280' : '#d1d5db',
                    textDecoration: s.completed ? 'line-through' : 'none',
                    opacity: s.completed ? 0.6 : 1
                }}
                className="flex-1 cursor-pointer select-none"
                onClick={() => toggle(s.id)}
             >
                 {s.title}
             </motion.span>
          )}

          <div className="opacity-0 group-hover:opacity-100 flex gap-2 transition-opacity">
            <button onClick={() => startEdit(s)}><Edit2 size={12} className="text-gray-400 hover:text-white" /></button>
            <button onClick={() => remove(s.id)}><Trash2 size={12} className="text-gray-400 hover:text-red-400" /></button>
          </div>
        </motion.div>
      ))}
      
      <div className="flex items-center gap-2 mt-2 pl-2">
         <button onClick={() => setIsAdding(!isAdding)} className="flex items-center gap-1 text-xs text-neon-blue hover:text-white transition-colors font-bold tracking-wide">
           <Plus size={12} /> {subtasks.length === 0 ? "Add Subtask" : "Add Another"}
         </button>
      </div>
      
      <AnimatePresence>
        {isAdding && (
          <motion.div initial={{opacity:0, height:0}} animate={{opacity:1, height:'auto'}} exit={{opacity:0, height:0}} className="flex gap-2 overflow-hidden pl-2">
             <input 
               className="flex-1 bg-black/30 border border-white/10 rounded px-2 py-1 text-xs focus:border-neon-blue outline-none text-white"
               placeholder="Subtask title..."
               autoFocus
               value={newSubtask}
               onChange={e => setNewSubtask(e.target.value)}
               onKeyDown={e => e.key === 'Enter' && add()}
             />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Task Detail Modal ---
const TaskDetailModal = ({ roadmapId, chapterId, taskId, onClose }: { roadmapId: string, chapterId: string, taskId: string, onClose: () => void }) => {
    const { roadmaps, updateRoadmap, gainXp } = useApp();
    const roadmap = roadmaps.find(r => r.id === roadmapId);
    const chapter = roadmap?.chapters.find(c => c.id === chapterId);
    const task = chapter?.tasks.find(t => t.id === taskId);

    // Local state for inputs to avoid jitter
    const [notes, setNotes] = useState(task?.notes || '');
    const [title, setTitle] = useState(task?.title || '');
    
    useEffect(() => {
        if(task) {
            setNotes(task.notes || '');
            setTitle(task.title);
        }
    }, [task]);

    if (!task || !roadmap || !chapter) return null;

    const handleUpdate = (updates: Partial<Task>) => {
        if (updates.completed !== undefined) {
            if (updates.completed) gainXp(150);
            else gainXp(-150);
        }

        const newChapters = roadmap.chapters.map(c => {
            if (c.id !== chapterId) return c;
            return {
                ...c,
                tasks: c.tasks.map(t => t.id === taskId ? { ...t, ...updates } : t)
            };
        });
        
        // Recalc progress
        let total = 0;
        let completed = 0;
        newChapters.forEach(c => {
            c.tasks.forEach(t => {
                total++;
                if (t.completed) completed++;
            });
        });
        
        updateRoadmap(roadmapId, { 
            chapters: newChapters, 
            progress: total === 0 ? 0 : (completed / total) * 100 
        });
    };
    
    const updateSubtasks = (newSubtasks: Subtask[]) => {
        handleUpdate({ subtasks: newSubtasks });
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4" onClick={onClose}>
             <motion.div 
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg glass-panel rounded-2xl border border-neon-blue/30 overflow-hidden shadow-[0_0_50px_rgba(0,243,255,0.15)] flex flex-col max-h-[85vh]"
             >
                {/* Header */}
                <div className="p-6 border-b border-white/10 flex justify-between items-start bg-black/40 shrink-0">
                    <div className="flex-1 mr-4">
                        <div className="text-xs text-neon-blue font-bold uppercase tracking-wider mb-2 opacity-80">{chapter.title}</div>
                        <input 
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            onBlur={() => handleUpdate({ title })}
                            className="bg-transparent text-2xl font-bold text-white w-full outline-none placeholder:text-gray-600 border-b border-transparent focus:border-neon-blue/50 transition-colors pb-1"
                            placeholder="Task Title"
                        />
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg transition-colors"><X size={20} /></button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-6 overflow-y-auto custom-scrollbar">
                    
                    {/* Status */}
                    <div className="flex items-center gap-4 p-4 bg-white/5 rounded-xl border border-white/5 hover:border-white/10 transition-colors">
                         <div className={`p-3 rounded-full ${task.completed ? 'bg-green-500/20 text-green-500 shadow-[0_0_10px_rgba(34,197,94,0.3)]' : 'bg-gray-800 text-gray-400'}`}>
                             <CheckCircle size={24} />
                         </div>
                         <div className="flex-1">
                             <div className="font-bold text-sm">Mission Status</div>
                             <div className="text-xs text-gray-400">{task.completed ? 'Objective Complete' : 'Pending Action'}</div>
                         </div>
                         <button 
                            onClick={() => handleUpdate({ completed: !task.completed })}
                            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${task.completed ? 'bg-green-500 text-black shadow-lg shadow-green-500/20' : 'bg-white/10 hover:bg-white/20 border border-white/10'}`}
                         >
                             {task.completed ? 'Reopen' : 'Complete'}
                         </button>
                    </div>

                    {/* Notes */}
                    <div>
                        <div className="flex items-center gap-2 mb-2 text-sm font-bold text-gray-300">
                            <FileText size={16} className="text-neon-purple" /> Mission Log
                        </div>
                        <textarea 
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            onBlur={() => handleUpdate({ notes })}
                            placeholder="Add detailed notes, links, or resources..."
                            className="w-full h-32 bg-black/30 border border-white/10 rounded-xl p-4 text-sm text-gray-300 focus:border-neon-purple focus:shadow-[0_0_15px_rgba(188,19,254,0.1)] outline-none resize-none transition-all"
                        />
                    </div>

                    {/* Subtasks */}
                    <div>
                        <div className="flex items-center gap-2 mb-2 text-sm font-bold text-gray-300">
                            <GitGraph size={16} className="text-neon-blue" /> Directives
                        </div>
                        <div className="bg-black/30 rounded-xl p-4 border border-white/10">
                            <SubtaskList subtasks={task.subtasks} onUpdate={updateSubtasks} />
                        </div>
                    </div>
                </div>
             </motion.div>
        </div>
    );
};

// --- UTILS ---

const NexusTooltip: React.FC<{ children: React.ReactNode; content: React.ReactNode }> = ({ children, content }) => {
  const [hovered, setHovered] = useState(false);
  
  return (
    <div className="relative w-full flex flex-col items-center group" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-full mb-3 z-50 whitespace-nowrap"
          >
             <div className="bg-black/80 border border-neon-blue/30 text-white text-xs px-3 py-2 rounded-lg shadow-[0_0_15px_rgba(0,243,255,0.2)] backdrop-blur-md flex flex-col items-center gap-1">
                {content}
                <div className="absolute top-full mt-[1px] left-1/2 -translate-x-1/2 border-4 border-transparent border-t-neon-blue/30"></div>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
      {children}
    </div>
  );
};

// --- VIEW COMPONENTS ---

// 1. LIST VIEW (Classic + Edit Capabilities)
const ListView: React.FC<{ roadmap: Roadmap }> = ({ roadmap }) => {
  const { updateRoadmap } = useApp();
  const [editingChapterId, setEditingChapterId] = useState<string | null>(null);
  const [newChapterTitle, setNewChapterTitle] = useState('');

  const addChapter = () => {
      const newChapter: Chapter = {
          id: `c-${Date.now()}`,
          title: 'New Phase',
          order: roadmap.chapters.length,
          tasks: []
      };
      updateRoadmap(roadmap.id, { chapters: [...roadmap.chapters, newChapter] });
  };

  const updateChapterTitle = (chapterId: string, title: string) => {
      const newChapters = roadmap.chapters.map(c => c.id === chapterId ? { ...c, title } : c);
      updateRoadmap(roadmap.id, { chapters: newChapters });
      setEditingChapterId(null);
  };

  const addTask = (chapterId: string) => {
      const newChapters = roadmap.chapters.map(c => {
          if(c.id !== chapterId) return c;
          return {
              ...c,
              tasks: [...c.tasks, {
                  id: `t-${Date.now()}`,
                  title: 'New Directive',
                  completed: false,
                  subtasks: []
              }]
          };
      });
      updateRoadmap(roadmap.id, { chapters: newChapters });
  };

  const deleteChapter = (chapterId: string) => {
      if(!confirm("Delete this phase?")) return;
      updateRoadmap(roadmap.id, { chapters: roadmap.chapters.filter(c => c.id !== chapterId) });
  };

  return (
    <div className="space-y-8 p-4 pb-20">
       {roadmap.chapters.map(chapter => (
         <div key={chapter.id} className="space-y-3 group/chapter">
            <div className="flex items-center justify-between pl-2 border-l-2 border-neon-purple hover:border-neon-blue transition-colors">
                {editingChapterId === chapter.id ? (
                     <div className="flex items-center gap-2 pl-2">
                        <input 
                            autoFocus
                            className="bg-black/50 border border-neon-blue rounded px-2 py-1 text-sm text-white font-bold"
                            value={newChapterTitle}
                            onChange={e => setNewChapterTitle(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && updateChapterTitle(chapter.id, newChapterTitle)}
                        />
                        <button onClick={() => updateChapterTitle(chapter.id, newChapterTitle)}><Save size={16} className="text-neon-blue" /></button>
                     </div>
                ) : (
                    <h4 className="font-cyber text-neon-purple text-sm uppercase tracking-widest pl-2 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-neon-purple shadow-[0_0_10px_#bc13fe]"></span>
                        <span className="cursor-pointer hover:text-white" onClick={() => { setNewChapterTitle(chapter.title); setEditingChapterId(chapter.id); }}>
                            {chapter.title}
                        </span>
                    </h4>
                )}
                
                <div className="opacity-0 group-hover/chapter:opacity-100 transition-opacity flex items-center gap-2 pr-2">
                    <button onClick={() => addTask(chapter.id)} className="text-xs text-neon-blue hover:text-white flex items-center gap-1 bg-neon-blue/10 px-2 py-1 rounded">
                        <Plus size={12} /> Add Task
                    </button>
                    <button onClick={() => deleteChapter(chapter.id)} className="text-xs text-red-500 hover:text-white bg-red-500/10 px-2 py-1 rounded">
                        <Trash2 size={12} />
                    </button>
                </div>
            </div>
            
            <div className="space-y-3 pl-4">
               {chapter.tasks.map(task => (
                 <TaskCard key={task.id} roadmapId={roadmap.id} chapterId={chapter.id} task={task} mode="list" />
               ))}
               {chapter.tasks.length === 0 && (
                   <div onClick={() => addTask(chapter.id)} className="p-4 border-2 border-dashed border-white/5 rounded-xl text-center text-gray-500 text-xs cursor-pointer hover:border-white/20 hover:text-white transition-all">
                       + Add First Directive
                   </div>
               )}
            </div>
         </div>
       ))}
       
       <button 
         onClick={addChapter}
         className="w-full py-4 border-2 border-dashed border-white/10 rounded-2xl text-gray-400 hover:border-neon-blue hover:text-neon-blue hover:bg-neon-blue/5 transition-all flex items-center justify-center gap-2 font-bold"
       >
           <Plus size={20} /> ADD NEW PHASE
       </button>
    </div>
  );
};

// 2. NEXUS VIEW (Tree / Org Chart)
const NexusView: React.FC<{ roadmap: Roadmap, onTaskClick: (cid: string, tid: string) => void }> = ({ roadmap, onTaskClick }) => {
  return (
    <div className="overflow-x-auto pb-20 pt-10 px-4 custom-scrollbar min-h-[600px] flex flex-col items-center bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-gray-900/50 to-transparent">
        {/* Root Node */}
        <motion.div 
          initial={{ scale: 0 }} animate={{ scale: 1 }} 
          whileHover={{ scale: 1.05 }}
          className="relative z-10 mb-16 flex flex-col items-center"
        >
           <NexusTooltip content={
               <div className="text-center">
                   <div className="font-bold text-neon-blue">{roadmap.title}</div>
                   <div className="text-gray-300 text-[10px]">{Math.round(roadmap.progress)}% Protocol Complete</div>
               </div>
           }>
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-neon-blue to-purple-600 p-[2px] shadow-[0_0_40px_rgba(0,243,255,0.3)] animate-pulse-slow cursor-pointer transition-transform">
                    <div className="w-full h-full rounded-full bg-black flex items-center justify-center text-center p-2 text-xs font-bold border border-white/10 z-20 relative">
                        {roadmap.title}
                    </div>
                    <div className="absolute inset-0 rounded-full bg-neon-blue/20 blur-xl animate-pulse z-0"></div>
                </div>
           </NexusTooltip>
           <div className="h-16 w-[2px] bg-gradient-to-b from-neon-blue to-transparent shadow-[0_0_10px_#00f3ff]"></div>
        </motion.div>

        {/* Chapters Row */}
        <div className="flex gap-20 items-start">
           {roadmap.chapters.map((chapter, i) => {
               const completedTasks = chapter.tasks.filter(t => t.completed).length;
               const totalTasks = chapter.tasks.length;
               const pct = totalTasks > 0 ? Math.round((completedTasks/totalTasks)*100) : 0;

               return (
                  <motion.div 
                    key={chapter.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex flex-col items-center relative group"
                  >
                     {/* Connectors */}
                     <div className="absolute -top-16 left-1/2 w-[2px] h-16 bg-white/10 group-hover:bg-neon-purple/50 transition-colors"></div>
                     <div className="absolute -top-16 left-[-50%] right-[-50%] h-[2px] bg-white/10" style={{ display: i === 0 || i === roadmap.chapters.length - 1 ? 'none' : 'block' }}></div>
                     {i === 0 && <div className="absolute -top-16 left-1/2 w-[500px] h-[2px] bg-gradient-to-l from-white/10 to-transparent origin-left"></div>}
                     {i === roadmap.chapters.length - 1 && <div className="absolute -top-16 right-1/2 w-[500px] h-[2px] bg-gradient-to-r from-white/10 to-transparent origin-right"></div>}

                     {/* Chapter Node */}
                     <NexusTooltip content={
                         <div className="text-center">
                             <div className="font-bold text-neon-purple">{chapter.title}</div>
                             <div className="text-[10px] text-gray-300">{completedTasks}/{totalTasks} Tasks Complete ({pct}%)</div>
                         </div>
                     }>
                         <motion.div 
                            whileHover={{ scale: 1.05, filter: 'brightness(1.2)' }}
                            className="w-64 p-4 glass-panel rounded-2xl border border-neon-purple/30 text-center mb-8 shadow-[0_5px_20px_rgba(0,0,0,0.5)] backdrop-blur-xl z-10 relative overflow-visible cursor-pointer hover:border-neon-purple transition-all hover:shadow-[0_0_20px_rgba(188,19,254,0.3)]"
                         >
                            <div className="absolute inset-0 bg-neon-purple/5 rounded-2xl overflow-hidden"></div>
                            <h3 className="font-bold text-white truncate text-sm relative z-10">{chapter.title}</h3>
                            <div className="text-[10px] text-gray-400 mt-1 relative z-10">{totalTasks} TASKS</div>
                            
                            {/* Mini Progress Bar in Chapter Node */}
                            <div className="absolute bottom-0 left-0 h-1 bg-gray-800 w-full rounded-b-2xl overflow-hidden">
                                <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${pct}%` }}
                                    className="h-full bg-neon-purple"
                                />
                            </div>

                            {/* Hover Badge for Task Count */}
                            <div className="absolute -top-3 -right-3 bg-neon-blue text-black text-[10px] font-bold px-2.5 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-[0_0_10px_#00f3ff] translate-y-2 group-hover:translate-y-0 pointer-events-none z-30">
                                {totalTasks} Tasks
                            </div>
                         </motion.div>
                     </NexusTooltip>

                     {/* Tasks Column */}
                     <div className="flex flex-col gap-4 w-72 relative">
                        <div className="absolute top-[-32px] left-1/2 w-[1px] h-8 bg-gradient-to-b from-neon-purple/30 to-white/10"></div>
                        {chapter.tasks.map((task, j) => (
                           <NexusTooltip key={task.id} content={
                               <div className="text-center min-w-[120px]">
                                   <div className="font-bold text-white mb-1">{task.title}</div>
                                   <div className={`text-[10px] font-bold uppercase ${task.completed ? 'text-green-400' : 'text-orange-400'}`}>
                                       {task.completed ? 'MISSION COMPLETE' : 'PENDING'}
                                   </div>
                                   {task.subtasks.length > 0 && (
                                       <div className="text-[9px] text-gray-400 mt-1">
                                           {task.subtasks.filter(s=>s.completed).length}/{task.subtasks.length} Subtasks
                                       </div>
                                   )}
                               </div>
                           }>
                               <div className="relative w-full">
                                   {j > 0 && <div className="absolute -top-4 left-1/2 w-[1px] h-4 bg-white/10"></div>}
                                   <TaskCard 
                                      roadmapId={roadmap.id} 
                                      chapterId={chapter.id} 
                                      task={task} 
                                      mode="nexus"
                                      onDetailClick={() => onTaskClick(chapter.id, task.id)} 
                                   />
                               </div>
                           </NexusTooltip>
                        ))}
                     </div>
                  </motion.div>
               );
           })}
        </div>
    </div>
  );
};

// 3. LEGENDARY TIMELINE VIEW

// --- Timeline Node (Circular Progress) ---
const TimelineNode = ({ progress, active, locked, index }: any) => {
    const radius = 18;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (progress / 100) * circumference;
    const isMastered = progress === 100;

    return (
        <div className={`relative w-12 h-12 flex items-center justify-center z-20 transition-all duration-500 ${active ? 'scale-125' : 'scale-100'}`}>
             {/* Glowing Backdrops */}
             <div className={`absolute inset-0 rounded-full blur-md transition-all duration-500 ${isMastered ? 'bg-yellow-500/60' : active ? 'bg-neon-blue/50' : locked ? 'bg-transparent' : 'bg-neon-purple/30'}`}></div>
             
             {/* Core */}
             <div className={`w-8 h-8 rounded-full z-10 flex items-center justify-center font-bold text-xs border-2 transition-all duration-500 ${
                 isMastered ? 'bg-black border-yellow-500 text-yellow-500 shadow-[0_0_20px_rgba(234,179,8,0.5)]' :
                 active ? 'bg-black border-neon-blue text-neon-blue shadow-[0_0_15px_#00f3ff]' : 
                 locked ? 'bg-gray-900 border-gray-700 text-gray-600' : 
                 'bg-black border-neon-purple text-neon-purple'
             }`}>
                 {isMastered ? <Trophy size={14} /> : locked ? <Lock size={12} /> : index + 1}
             </div>

             {/* Progress Ring */}
             <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 48 48">
                 <circle cx="24" cy="24" r={radius} fill="none" stroke={locked ? '#333' : 'rgba(255,255,255,0.1)'} strokeWidth="2" />
                 {!locked && (
                     <motion.circle 
                        cx="24" cy="24" r={radius} fill="none" 
                        stroke={isMastered ? '#eab308' : '#00f3ff'} 
                        strokeWidth="2"
                        strokeDasharray={circumference}
                        animate={{ strokeDashoffset }}
                        transition={{ duration: 1.5, ease: "easeInOut" }}
                        strokeLinecap="round"
                        className={isMastered ? "drop-shadow-[0_0_5px_rgba(234,179,8,0.8)]" : "drop-shadow-[0_0_3px_rgba(0,243,255,0.5)]"}
                     />
                 )}
             </svg>
        </div>
    );
};

// --- 3D Timeline Card with Direct Edit ---
const Timeline3DCard = ({ roadmapId, chapter, index, alignRight, locked, isActive }: any) => {
    const ref = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end center"] });
    const opacity = useTransform(scrollYProgress, [0, 0.3], [0, 1]);
    const x = useTransform(scrollYProgress, [0, 0.3], [alignRight ? 100 : -100, 0]);
    
    // 3D Tilt Effect on Hover
    const xSpring = useSpring(0, { stiffness: 300, damping: 30 });
    const ySpring = useSpring(0, { stiffness: 300, damping: 30 });
    
    // Edit Mode State
    const [isAdding, setIsAdding] = useState(false);
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const { updateRoadmap, roadmaps } = useApp();

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        const xPct = mouseX / width - 0.5;
        const yPct = mouseY / height - 0.5;
        xSpring.set(xPct * 10); // Rotate Y
        ySpring.set(yPct * -10); // Rotate X
    };

    const handleMouseLeave = () => {
        xSpring.set(0);
        ySpring.set(0);
    };

    const handleDirectAdd = () => {
        if (!newTaskTitle.trim()) return;
        const map = roadmaps.find(r => r.id === roadmapId);
        if (!map) return;

        const newChapters = map.chapters.map(c => {
            if (c.id !== chapter.id) return c;
            return {
                ...c,
                tasks: [...c.tasks, {
                    id: `t-${Date.now()}`,
                    title: newTaskTitle,
                    completed: false,
                    subtasks: []
                }]
            };
        });
        
        updateRoadmap(roadmapId, { chapters: newChapters });
        setNewTaskTitle('');
        setIsAdding(false);
    };

    return (
        <motion.div 
            ref={ref}
            style={{ opacity, x, perspective: 1000 }}
            className={`flex-1 relative ${alignRight ? 'pl-12 md:pl-0 md:text-right' : 'pl-12 md:pl-0 text-left'}`}
        >
            <motion.div
                style={{ rotateX: ySpring, rotateY: xSpring }}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                className={`relative glass-panel p-6 rounded-2xl border transition-all duration-500 group transform-style-3d ${
                    locked ? 'border-white/5 opacity-60 grayscale pointer-events-none' : 
                    isActive ? 'border-neon-blue shadow-[0_0_30px_rgba(0,243,255,0.15)] bg-black/60' : 
                    'border-white/10 hover:border-neon-purple/50'
                }`}
            >
                {/* Connector Line Markers */}
                <div className={`absolute top-6 w-10 h-[2px] bg-gradient-to-r from-neon-blue to-transparent flex items-center ${alignRight ? '-left-10 md:left-auto md:-right-10 md:bg-gradient-to-l justify-end' : '-left-10 justify-start'}`}>
                    {!locked && (
                        <>
                            <div className="absolute -top-4 text-[9px] text-neon-blue font-mono whitespace-nowrap opacity-70">
                                EST. 2 WKS
                            </div>
                            <div className="absolute -bottom-4 text-[9px] text-yellow-500 font-mono whitespace-nowrap opacity-70">
                                LVL {index + 1}
                            </div>
                        </>
                    )}
                </div>

                {/* Holographic Overlay */}
                {!locked && <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl" />}

                {/* Header */}
                <div className={`flex items-center gap-3 mb-4 ${alignRight ? 'md:flex-row-reverse' : ''}`}>
                    <div className={`p-2 rounded-lg ${locked ? 'bg-gray-800' : isActive ? 'bg-neon-blue text-black' : 'bg-neon-purple/20 text-neon-purple'}`}>
                        {locked ? <Lock size={18} /> : isActive ? <Zap size={18} /> : <Target size={18} />}
                    </div>
                    <div>
                        <h3 className={`font-bold text-lg ${isActive ? 'text-white text-shadow-neon' : 'text-gray-300'}`}>{chapter.title}</h3>
                        <div className={`text-[10px] font-mono ${locked ? 'text-gray-600' : 'text-neon-blue'}`}>
                            PHASE {index + 1} // {locked ? 'LOCKED' : isActive ? 'ACTIVE PROTOCOL' : 'COMPLETED'}
                        </div>
                    </div>
                </div>

                {/* Rewards / Stats */}
                {!locked && (
                    <div className={`flex gap-3 mb-4 text-xs font-mono text-gray-500 ${alignRight ? 'md:justify-end' : ''}`}>
                        <span className="flex items-center gap-1"><Award size={12} className="text-yellow-500" /> {chapter.tasks.length * 150} XP</span>
                        <span className="flex items-center gap-1"><Shield size={12} className="text-green-500" /> {chapter.tasks.length} OBJs</span>
                    </div>
                )}

                {/* Tasks */}
                <div className="space-y-2 relative z-10">
                    {chapter.tasks.map((task: Task) => (
                        <TimelineTaskItem key={task.id} roadmapId={roadmapId} chapterId={chapter.id} task={task} alignRight={alignRight} />
                    ))}
                </div>

                {/* Direct Add Input */}
                {!locked && (
                    <div className={`mt-3 ${alignRight ? 'md:flex md:justify-end' : ''}`}>
                         {isAdding ? (
                             <motion.div 
                               initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                               className="flex items-center gap-2 bg-black/50 border border-neon-blue rounded-lg p-1"
                             >
                                 <input 
                                    autoFocus
                                    className="bg-transparent text-sm text-white outline-none px-2 py-1 min-w-[150px]"
                                    placeholder="New Directive..."
                                    value={newTaskTitle}
                                    onChange={e => setNewTaskTitle(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && handleDirectAdd()}
                                 />
                                 <button onClick={handleDirectAdd} className="p-1 hover:bg-neon-blue hover:text-black rounded transition-colors"><Plus size={14}/></button>
                                 <button onClick={() => setIsAdding(false)} className="p-1 hover:text-red-500 transition-colors"><X size={14}/></button>
                             </motion.div>
                         ) : (
                            <button 
                                onClick={() => setIsAdding(true)}
                                className={`text-xs text-gray-500 hover:text-neon-blue flex items-center gap-1 transition-colors ${alignRight ? 'md:flex-row-reverse' : ''}`}
                            >
                                <Plus size={12} /> INJECT NEW OBJECTIVE
                            </button>
                         )}
                    </div>
                )}
                
            </motion.div>
        </motion.div>
    );
};

// --- Warp Navigation Sidebar ---
const ChronoNav = ({ chapters, activeIndex, onWarp }: any) => {
    return (
        <div className="fixed right-4 top-1/2 -translate-y-1/2 z-50 hidden xl:flex flex-col gap-3 p-3 glass-panel rounded-full border border-white/5">
            <div className="text-[9px] font-mono text-gray-500 text-center mb-2 tracking-tighter rotate-90">WARP</div>
            {chapters.map((c: Chapter, i: number) => {
                const isActive = i === activeIndex;
                const isPast = i < activeIndex;
                return (
                    <button 
                        key={c.id}
                        onClick={() => onWarp(i)}
                        className="group relative flex items-center justify-center"
                    >
                        <div className={`w-3 h-3 rounded-full transition-all duration-300 border ${
                            isActive ? 'bg-neon-blue border-neon-blue scale-125 shadow-[0_0_10px_#00f3ff]' :
                            isPast ? 'bg-neon-purple border-neon-purple' :
                            'bg-gray-800 border-gray-700 group-hover:border-white'
                        }`} />
                        
                        {/* Tooltip */}
                        <div className="absolute right-8 opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 text-white text-[10px] px-2 py-1 rounded border border-white/10 whitespace-nowrap pointer-events-none">
                            PHASE {i + 1}: {c.title.slice(0, 15)}...
                        </div>
                    </button>
                );
            })}
        </div>
    );
};

const TimelineView: React.FC<{ roadmap: Roadmap }> = ({ roadmap }) => {
  const activeIndex = roadmap.chapters.findIndex(c => !c.tasks.every(t => t.completed));
  const safeActiveIndex = activeIndex === -1 ? roadmap.chapters.length - 1 : activeIndex;

  const scrollToChapter = (index: number) => {
     const el = document.getElementById(`chapter-${index}`);
     if(el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="max-w-5xl mx-auto p-4 relative min-h-full pb-40">
       {/* Warp Nav */}
       <ChronoNav chapters={roadmap.chapters} activeIndex={safeActiveIndex} onWarp={scrollToChapter} />

       {/* Header */}
       <div className="text-center mb-16 mt-8 relative">
           <h2 className="text-4xl font-bold font-cyber text-transparent bg-clip-text bg-gradient-to-b from-neon-blue to-purple-500 tracking-widest drop-shadow-[0_0_15px_rgba(0,243,255,0.3)]">
               CHRONO-LINK PROTOCOL
           </h2>
           <p className="text-xs text-gray-500 mt-2 tracking-[0.5em] uppercase">Temporal Mission Visualization</p>
           <button 
             onClick={() => scrollToChapter(safeActiveIndex)}
             className="absolute right-0 top-1/2 -translate-y-1/2 bg-neon-blue/10 border border-neon-blue text-neon-blue px-4 py-2 rounded-full text-xs font-bold hover:bg-neon-blue hover:text-black transition-all flex items-center gap-2"
           >
               <Play size={12} /> JUMP TO ACTIVE
           </button>
       </div>

       {/* The Central Energy Beam */}
       <div className="absolute top-32 bottom-0 left-[27px] md:left-1/2 w-[4px] md:-translate-x-1/2 bg-gray-800/50 rounded-full overflow-hidden">
           {/* Active Beam */}
           <motion.div 
              initial={{ height: 0 }}
              animate={{ height: `${((safeActiveIndex + 0.5) / roadmap.chapters.length) * 100}%` }}
              transition={{ duration: 2, ease: "easeInOut" }}
              className="w-full bg-gradient-to-b from-neon-blue via-purple-500 to-neon-pink shadow-[0_0_20px_rgba(0,243,255,0.5)]"
           />
           {/* Pulsing Core */}
           <motion.div 
              animate={{ top: ["0%", "100%"] }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="absolute left-0 right-0 h-20 bg-white/20 blur-md"
           />
       </div>
       
       <div className="space-y-24 relative z-10">
          {roadmap.chapters.map((chapter, i) => {
             const isCompleted = chapter.tasks.every(t => t.completed);
             const isActive = i === safeActiveIndex;
             const isLocked = i > safeActiveIndex;
             
             const completedCount = chapter.tasks.filter(t => t.completed).length;
             const progress = (completedCount / chapter.tasks.length) * 100;

             return (
                 <div 
                    id={`chapter-${i}`}
                    key={chapter.id}
                    className={`relative flex flex-col md:flex-row gap-12 md:gap-24 items-start ${i % 2 !== 0 ? 'md:flex-row-reverse' : ''}`}
                 >
                    {/* Central Node */}
                    <div className="absolute left-[5px] md:left-1/2 md:-translate-x-1/2 top-6 z-20">
                        <TimelineNode progress={progress} active={isActive} locked={isLocked} index={i} />
                    </div>

                    {/* Card Content */}
                    <Timeline3DCard 
                        roadmapId={roadmap.id}
                        chapter={chapter}
                        index={i}
                        alignRight={i % 2 === 0}
                        locked={isLocked}
                        isActive={isActive}
                    />
                    
                    {/* Spacer for alignment */}
                    <div className="hidden md:block flex-1" />
                 </div>
             );
          })}
       </div>

       {/* End Cap */}
       <div className="mt-24 flex flex-col items-center justify-center gap-4 opacity-50">
           <div className="w-2 h-24 bg-gradient-to-b from-gray-800 to-transparent" />
           <div className="text-xs font-mono text-gray-600">END OF TRANSMISSION</div>
       </div>
    </div>
  );
};

// Helper Component for Timeline Items
const TimelineTaskItem: React.FC<{ roadmapId: string, chapterId: string, task: Task, alignRight: boolean }> = ({ roadmapId, chapterId, task, alignRight }) => {
    const { handleToggleTask } = useTaskOperations(roadmapId, chapterId, task);
    
    return (
        <div 
            onClick={handleToggleTask}
            className={`flex items-center gap-3 cursor-pointer group ${alignRight ? 'md:flex-row-reverse' : ''}`}
        >
             <motion.div 
                whileTap={{ scale: 0.8 }}
                className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors duration-300 flex-shrink-0 ${task.completed ? 'bg-green-500 border-green-500 shadow-[0_0_8px_#22c55e]' : 'bg-black/50 border-gray-600 group-hover:border-white'}`}
             >
                 <AnimatePresence>
                    {task.completed && (
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                            <CheckCircle size={12} className="text-black" />
                        </motion.div>
                    )}
                 </AnimatePresence>
             </motion.div>
             <span className={`text-sm transition-all duration-300 ${task.completed ? 'text-gray-500 line-through decoration-gray-600' : 'text-gray-300 group-hover:text-white'}`}>
                {task.title}
             </span>
        </div>
    );
};

// --- SHARED TASK CARD ---
const TaskCard: React.FC<{ 
  roadmapId: string, 
  chapterId: string, 
  task: Task, 
  mode: 'list' | 'nexus',
  onDetailClick?: () => void
}> = ({ roadmapId, chapterId, task, mode, onDetailClick }) => {
  const { handleToggleTask, updateSubtasks } = useTaskOperations(roadmapId, chapterId, task);
  const [isExpanded, setIsExpanded] = useState(false);

  const progress = task.subtasks.length > 0 
    ? Math.round((task.subtasks.filter(s => s.completed).length / task.subtasks.length) * 100) 
    : 0;

  // Nexus Mode Card
  if (mode === 'nexus') {
    return (
      <motion.div 
        whileHover={{ scale: 1.02, y: -2, filter: 'brightness(1.2)' }}
        whileTap={{ scale: 0.98 }}
        className={`p-0 rounded-xl border transition-all relative overflow-hidden bg-black/60 backdrop-blur-sm group ${task.completed ? 'border-green-500/30 shadow-[0_0_15px_rgba(74,222,128,0.1)]' : 'border-white/10 hover:border-neon-blue/50'}`}
      >
         {/* Content Container */}
         <div className="p-3 pb-2">
             <div className="flex items-start justify-between gap-3">
                <div 
                    onClick={() => {
                        if(onDetailClick) onDetailClick();
                        else handleToggleTask();
                    }} 
                    className="flex items-start gap-2 flex-1 cursor-pointer"
                >
                   <motion.div 
                     whileTap={{ scale: 0.8 }}
                     onClick={(e) => { e.stopPropagation(); handleToggleTask(); }}
                     className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center transition-colors duration-300 ${task.completed ? 'bg-green-500 border-green-500' : 'border-gray-500 bg-black/50 hover:border-white'}`}
                   >
                     <AnimatePresence>
                        {task.completed && (
                            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                                <CheckCircle size={10} className="text-black" />
                            </motion.div>
                        )}
                     </AnimatePresence>
                   </motion.div>
                   <span className={`text-xs font-bold leading-tight transition-colors ${task.completed ? 'text-gray-500 line-through' : 'text-gray-200 group-hover:text-neon-blue'}`}>{task.title}</span>
                </div>
                
                <button onClick={(e) => { e.stopPropagation(); setIsExpanded(!isExpanded); }} className="text-gray-500 hover:text-white flex-shrink-0 z-20">
                   {task.subtasks.length > 0 ? (
                      <div className="flex items-center gap-1 bg-white/5 px-1.5 py-0.5 rounded hover:bg-white/10 transition-colors">
                         <span className="text-[9px] font-cyber">{progress}%</span>
                         <ChevronDown size={10} className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                      </div>
                   ) : (
                      <Plus size={12} />
                   )}
                </button>
             </div>
         </div>

         {/* Progress Bar for Nexus */}
         {task.subtasks.length > 0 && (
            <div className="h-[2px] w-full bg-gray-800 mt-1">
                <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5, ease: "easeInOut" }}
                    className="h-full bg-neon-blue shadow-[0_0_5px_#00f3ff]" 
                />
            </div>
         )}

         <AnimatePresence>
           {isExpanded && (
             <motion.div 
               initial={{ height: 0, opacity: 0 }} 
               animate={{ height: 'auto', opacity: 1 }} 
               exit={{ height: 0, opacity: 0 }}
               className="bg-black/20 border-t border-white/5"
             >
               <div className="p-2">
                   <SubtaskList subtasks={task.subtasks} onUpdate={updateSubtasks} />
               </div>
             </motion.div>
           )}
         </AnimatePresence>
      </motion.div>
    );
  }

  // List Mode Card
  return (
    <div className={`group rounded-xl border transition-all overflow-hidden relative ${task.completed ? 'bg-white/5 border-transparent' : 'bg-white/5 border-transparent hover:border-neon-blue/30 hover:bg-white/10'}`}>
        
        {/* Integrated Progress Bar */}
        {task.subtasks.length > 0 && (
            <div className="absolute bottom-0 left-0 w-full h-[2px] bg-gray-800/50">
                <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5 }}
                    className="h-full bg-gradient-to-r from-neon-blue to-neon-purple shadow-[0_0_10px_rgba(0,243,255,0.5)]"
                />
            </div>
        )}

        <div className="p-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 flex-1 cursor-pointer" onClick={handleToggleTask}>
                    <motion.div 
                        whileTap={{ scale: 0.9 }}
                        className={`relative w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${task.completed ? 'bg-neon-blue border-neon-blue shadow-[0_0_10px_#00f3ff]' : 'border-gray-600 group-hover:border-neon-blue'}`}
                    >
                        <AnimatePresence>
                            {task.completed && (
                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                                    <CheckCircle size={14} className="text-black" />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                    
                    <span className={`font-medium text-lg transition-all duration-300 ${task.completed ? 'text-gray-500 line-through decoration-2 decoration-gray-600' : 'text-gray-200 group-hover:text-white'}`}>
                        {task.title}
                    </span>
                </div>
                
                <div className="flex items-center gap-4">
                {task.subtasks.length > 0 && (
                    <div className="flex flex-col items-end">
                        <span className="text-xs text-neon-blue font-cyber font-bold">{progress}%</span>
                        <span className="text-[10px] text-gray-500">{task.subtasks.filter(s=>s.completed).length}/{task.subtasks.length} Steps</span>
                    </div>
                )}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2">
                     <button 
                        onClick={(e) => { e.stopPropagation(); if(onDetailClick) onDetailClick(); }}
                        className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-neon-blue transition-colors"
                        title="Edit Details"
                     >
                         <Edit2 size={14} />
                     </button>
                </div>
                <button 
                    onClick={() => setIsExpanded(!isExpanded)}
                    className={`p-2 rounded-lg hover:bg-white/10 transition-colors ${isExpanded ? 'bg-white/10 text-white' : 'text-gray-500'}`}
                >
                    {task.subtasks.length === 0 && !isExpanded ? <Plus size={18} /> : <ChevronDown size={18} className={`transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />}
                </button>
                </div>
            </div>
            
            <AnimatePresence>
                {isExpanded && (
                    <motion.div 
                        initial={{ height: 0, opacity: 0 }} 
                        animate={{ height: 'auto', opacity: 1 }} 
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="pt-4 pl-10 pr-2 pb-2">
                            <SubtaskList subtasks={task.subtasks} onUpdate={updateSubtasks} />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    </div>
  );
};


// --- MAIN PAGE COMPONENT ---

const Roadmaps = () => {
  const { roadmaps, deleteRoadmap, addRoadmap } = useApp();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list'|'nexus'|'timeline'>('list');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  
  const [showCreate, setShowCreate] = useState(false);
  const [createMode, setCreateMode] = useState<'AI' | 'MANUAL'>('AI');
  const [aiPrompt, setAiPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  // Manual Creation State
  const [manualTitle, setManualTitle] = useState('');
  const [manualDesc, setManualDesc] = useState('');
  const [manualCategory, setManualCategory] = useState('Dev');

  // Category Filter State
  const categories = ['All', ...Object.keys(CATEGORY_ICONS)];
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Task Edit Modal State
  const [editingTask, setEditingTask] = useState<{ roadmapId: string, chapterId: string, taskId: string } | null>(null);

  // Filter Roadmaps
  const filteredRoadmaps = roadmaps.filter(r => selectedCategory === 'All' || r.category === selectedCategory);
  const activeRoadmap = roadmaps.find(r => r.id === activeId);
  const deletingRoadmap = roadmaps.find(r => r.id === deletingId);

  const handleCreateAI = async () => {
    if (!aiPrompt) return;
    setLoading(true);
    
    // Generate with new deeper schema
    const result = await generateRoadmapAI(aiPrompt, "Intermediate");
    setLoading(false);

    if (result) {
        const newMap: Roadmap = {
            id: Date.now().toString(),
            title: result.title || aiPrompt,
            description: result.description || "AI Generated Roadmap",
            category: result.category || 'Dev', // Use AI category or default
            progress: 0,
            createdAt: new Date().toISOString(),
            chapters: result.chapters?.map((c: any, i: number) => ({
                id: `c-${Date.now()}-${i}`,
                title: c.title,
                order: i,
                tasks: c.tasks?.map((t: any, j: number) => ({
                    id: `t-${Date.now()}-${i}-${j}`,
                    title: t.title || t, // Handle if string or object
                    completed: false,
                    subtasks: t.subtasks?.map((s: string, k: number) => ({
                        id: `s-${Date.now()}-${i}-${j}-${k}`,
                        title: s,
                        completed: false
                    })) || []
                })) || []
            })) || []
        };
        addRoadmap(newMap);
        setShowCreate(false);
        setActiveId(newMap.id); // Auto open
        setAiPrompt('');
    }
  };

  const handleCreateManual = () => {
    if (!manualTitle.trim()) return;
    const newId = Date.now().toString();
    const newMap: Roadmap = {
        id: newId,
        title: manualTitle,
        description: manualDesc || 'Manual Protocol Initiated',
        category: manualCategory as any,
        progress: 0,
        createdAt: new Date().toISOString(),
        chapters: [
            {
                id: `c-${Date.now()}`,
                title: 'Phase 1: Initialization',
                order: 0,
                tasks: []
            }
        ]
    };
    addRoadmap(newMap);
    setShowCreate(false);
    setActiveId(newId);
    setManualTitle('');
    setManualDesc('');
  };

  const confirmDelete = () => {
      if (deletingId) {
          deleteRoadmap(deletingId);
          if (activeId === deletingId) setActiveId(null);
          setDeletingId(null);
      }
  };

  return (
    <motion.div layout className="max-w-6xl mx-auto min-h-[80vh] flex flex-col">
      {/* Task Detail Modal */}
      <AnimatePresence>
        {editingTask && (
            <TaskDetailModal 
                roadmapId={editingTask.roadmapId} 
                chapterId={editingTask.chapterId} 
                taskId={editingTask.taskId} 
                onClose={() => setEditingTask(null)} 
            />
        )}
      </AnimatePresence>

      {/* Delete Protocol Modal */}
      <AnimatePresence>
        {deletingId && deletingRoadmap && (
            <DeleteProtocolModal 
                isOpen={!!deletingId}
                onClose={() => setDeletingId(null)}
                onConfirm={confirmDelete}
                roadmapTitle={deletingRoadmap.title}
            />
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
        <div>
           <h1 className="text-4xl font-bold font-cyber text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-white flex items-center gap-3">
             <MapIcon className="text-neon-blue" /> Mission Control
           </h1>
           <p className="text-gray-400 mt-2">Select a roadmap to engage Nexus Visualization.</p>
        </div>
        
        <div className="flex gap-3">
           <button 
            onClick={() => setShowCreate(!showCreate)}
            className="px-6 py-2 bg-neon-blue/10 border border-neon-blue text-neon-blue rounded-full hover:bg-neon-blue hover:text-black transition-all font-bold shadow-[0_0_15px_rgba(0,243,255,0.2)] flex items-center gap-2"
           >
             <Sparkles size={18} /> New Mission
           </button>
        </div>
      </div>

      {/* Creation Modal */}
      <AnimatePresence>
        {showCreate && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              className="glass-panel overflow-hidden rounded-2xl mb-8 border border-neon-purple/50"
            >
               <div className="p-6 relative overflow-hidden">
                  <div className="absolute -right-10 -top-10 w-64 h-64 bg-neon-purple/20 blur-[80px] rounded-full pointer-events-none"></div>
                  
                  {/* Mode Tabs */}
                  <div className="flex gap-4 mb-6 border-b border-white/10">
                      <button 
                        onClick={() => setCreateMode('AI')}
                        className={`pb-2 px-4 font-bold text-sm flex items-center gap-2 transition-all border-b-2 ${createMode === 'AI' ? 'border-neon-purple text-white' : 'border-transparent text-gray-500'}`}
                      >
                          <Sparkles size={16} /> Neural Link (AI)
                      </button>
                      <button 
                        onClick={() => setCreateMode('MANUAL')}
                        className={`pb-2 px-4 font-bold text-sm flex items-center gap-2 transition-all border-b-2 ${createMode === 'MANUAL' ? 'border-neon-blue text-white' : 'border-transparent text-gray-500'}`}
                      >
                          <Keyboard size={16} /> Manual Override
                      </button>
                  </div>

                  {createMode === 'AI' ? (
                    <div className="space-y-4">
                        <div className="flex gap-4">
                            <input 
                            type="text" 
                            value={aiPrompt}
                            onChange={(e) => setAiPrompt(e.target.value)}
                            placeholder="Enter objective (e.g., 'Master Machine Learning', 'Build a Rocket')..."
                            className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 focus:border-neon-purple focus:outline-none transition-colors"
                            onKeyDown={e => e.key === 'Enter' && handleCreateAI()}
                            />
                            <button 
                            onClick={handleCreateAI} 
                            disabled={loading}
                            className="bg-neon-purple text-white px-8 py-3 rounded-xl font-bold hover:shadow-[0_0_20px_rgba(188,19,254,0.5)] disabled:opacity-50 flex items-center gap-2"
                            >
                            {loading ? (
                                <span className="flex items-center gap-2 animate-pulse">
                                    <span className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0s' }}></span>
                                    <span className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                                    <span className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                                    Synthesizing...
                                </span>
                            ) : (
                                <><Zap size={18} /> Ignite</>
                            )}
                            </button>
                        </div>
                        <p className="text-xs text-gray-500">* Generates a legendary, detailed protocol using the Gemini 2.5 Neural Engine.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input 
                                type="text" 
                                value={manualTitle}
                                onChange={(e) => setManualTitle(e.target.value)}
                                placeholder="Protocol Name (Title)..."
                                className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 focus:border-neon-blue focus:outline-none transition-colors"
                            />
                             <select 
                                value={manualCategory}
                                onChange={(e) => setManualCategory(e.target.value)}
                                className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 focus:border-neon-blue focus:outline-none transition-colors text-gray-300"
                             >
                                 {Object.keys(CATEGORY_ICONS).map(cat => (
                                     <option key={cat} value={cat}>{cat}</option>
                                 ))}
                             </select>
                         </div>
                         <textarea 
                            value={manualDesc}
                            onChange={(e) => setManualDesc(e.target.value)}
                            placeholder="Brief Mission Description (Optional)..."
                            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 focus:border-neon-blue focus:outline-none transition-colors resize-none h-20"
                         />
                         <div className="flex justify-end">
                             <button 
                                onClick={handleCreateManual} 
                                className="bg-neon-blue text-black px-8 py-3 rounded-xl font-bold hover:shadow-[0_0_20px_rgba(0,243,255,0.5)] flex items-center gap-2"
                             >
                                <Cpu size={18} /> Initialize
                             </button>
                         </div>
                    </div>
                  )}

               </div>
            </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col lg:flex-row gap-6 flex-1">
          {/* Sidebar List */}
          <div className={`lg:w-1/3 space-y-4 ${activeId ? 'hidden lg:block' : 'block'}`}>
             
             {/* Filter Bar */}
             <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
                <Filter size={16} className="text-gray-500 flex-shrink-0" />
                {categories.map(cat => (
                    <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3 py-1 text-xs rounded-full whitespace-nowrap transition-all border ${selectedCategory === cat ? 'bg-white text-black border-white' : 'bg-white/5 text-gray-400 border-transparent hover:bg-white/10'}`}
                    >
                        {cat}
                    </button>
                ))}
             </div>

             {filteredRoadmaps.length === 0 && (
                 <div className="text-center py-8 text-gray-500 text-sm">
                     No roadmaps found in this sector.
                 </div>
             )}

             {filteredRoadmaps.map(map => (
               <motion.div 
                 key={map.id}
                 layoutId={map.id}
                 onClick={() => setActiveId(map.id)}
                 className={`p-5 rounded-xl cursor-pointer border transition-all relative overflow-hidden group ${activeId === map.id ? 'bg-neon-blue/10 border-neon-blue shadow-[0_0_20px_rgba(0,243,255,0.1)]' : 'glass-panel border-white/5 hover:border-white/20'}`}
               >
                  <div className="flex justify-between items-start">
                     <div className="flex items-center gap-3">
                        <div className={`p-3 rounded-lg ${activeId === map.id ? 'bg-neon-blue text-black' : 'bg-gray-800 text-gray-400'}`}>
                           {CATEGORY_ICONS[map.category] ? React.createElement(CATEGORY_ICONS[map.category], { size: 20 }) : <ChevronRight />}
                        </div>
                        <div>
                           <h3 className={`font-bold ${activeId === map.id ? 'text-white' : 'text-gray-300'}`}>{map.title}</h3>
                           <p className="text-xs text-gray-500 mt-1">{map.chapters.reduce((acc, c) => acc + c.tasks.length, 0)} Tasks</p>
                        </div>
                     </div>
                     {activeId === map.id && <motion.div layoutId="active-glow" className="absolute inset-0 border-2 border-neon-blue rounded-xl" />}
                  </div>
                  
                  <div className="mt-4">
                     <div className="flex justify-between text-xs mb-1 text-gray-500">
                        <span>System Integrity</span>
                        <span>{Math.round(map.progress)}%</span>
                     </div>
                     <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }} animate={{ width: `${map.progress}%` }}
                          className={`h-full rounded-full ${activeId === map.id ? 'bg-neon-blue shadow-[0_0_10px_#00f3ff]' : 'bg-gray-600'}`} 
                        />
                     </div>
                  </div>

                  {/* Sidebar Delete Button - Improved hit area and visibility */}
                  <button 
                     onClick={(e) => { 
                         e.stopPropagation(); 
                         setDeletingId(map.id);
                     }}
                     className="absolute top-2 right-2 p-2 z-20 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                     title="Delete Roadmap"
                  >
                     <Trash2 size={16} />
                  </button>
               </motion.div>
             ))}
          </div>

          {/* Main View Area */}
          <AnimatePresence mode="wait">
             {activeRoadmap ? (
                <motion.div 
                   key="detail-view"
                   initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                   className="flex-1 glass-panel rounded-3xl border border-white/10 flex flex-col overflow-hidden min-h-[600px]"
                >
                   {/* Toolbar */}
                   <div className="p-4 md:p-6 border-b border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 bg-black/20 backdrop-blur-xl z-20">
                      <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-start">
                          <button onClick={() => setActiveId(null)} className="lg:hidden text-sm text-gray-400 hover:text-white flex items-center gap-1">
                             &larr; Back
                          </button>
                          
                          {/* Main View Delete Button */}
                          <button 
                            onClick={() => setDeletingId(activeRoadmap.id)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-red-500/10 border border-red-500/30 text-red-500 hover:bg-red-500 hover:text-white rounded-lg text-xs font-bold transition-all"
                          >
                             <Trash2 size={14} /> TERMINATE
                          </button>
                      </div>
                      
                      <div className="flex bg-black/40 p-1 rounded-lg border border-white/10 overflow-x-auto">
                         <button onClick={() => setViewMode('list')} className={`px-3 py-2 rounded-md flex items-center gap-2 text-xs font-bold transition-all whitespace-nowrap ${viewMode==='list' ? 'bg-neon-blue text-black' : 'hover:bg-white/10'}`}>
                            <Layout size={14} /> LIST
                         </button>
                         <button onClick={() => setViewMode('nexus')} className={`px-3 py-2 rounded-md flex items-center gap-2 text-xs font-bold transition-all whitespace-nowrap ${viewMode==='nexus' ? 'bg-neon-purple text-white shadow-[0_0_10px_rgba(188,19,254,0.5)]' : 'hover:bg-white/10'}`}>
                            <GitGraph size={14} /> NEXUS
                         </button>
                         <button onClick={() => setViewMode('timeline')} className={`px-3 py-2 rounded-md flex items-center gap-2 text-xs font-bold transition-all whitespace-nowrap ${viewMode==='timeline' ? 'bg-neon-pink text-black' : 'hover:bg-white/10'}`}>
                            <Target size={14} /> CHRONO
                         </button>
                      </div>
                      
                      <div className="hidden md:flex items-center gap-2 text-neon-blue font-cyber text-xl font-bold">
                          {Math.round(activeRoadmap.progress)}% <Trophy size={18} />
                      </div>
                   </div>

                   {/* View Content */}
                   <div className="flex-1 overflow-y-auto overflow-x-hidden relative custom-scrollbar">
                      {viewMode === 'nexus' && (
                         <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
                      )}
                      
                      <div className="relative z-10">
                         {viewMode === 'list' && (
                             <ListView roadmap={activeRoadmap} />
                         )}
                         {viewMode === 'nexus' && (
                             <NexusView 
                                roadmap={activeRoadmap} 
                                onTaskClick={(cid, tid) => setEditingTask({ roadmapId: activeRoadmap.id, chapterId: cid, taskId: tid })} 
                             />
                         )}
                         {viewMode === 'timeline' && <TimelineView roadmap={activeRoadmap} />}
                      </div>
                   </div>
                </motion.div>
             ) : (
                <div className="hidden lg:flex flex-1 glass-panel rounded-3xl items-center justify-center flex-col text-gray-500 p-10 text-center">
                   <MapIcon size={64} className="mb-6 opacity-20 animate-bounce" />
                   <h2 className="text-2xl font-bold text-gray-300">No Mission Selected</h2>
                   <p>Select a roadmap from the left or initialize a new protocol.</p>
                </div>
             )}
          </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default Roadmaps;
