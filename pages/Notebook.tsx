import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../contexts/AppContext';
import { 
  Search, Plus, Save, FileText, ArrowLeft, Mic, MicOff, 
  Wand2, Tag, Trash2, Monitor, BookOpen, Split, Maximize, Minimize,
  Download, Copy, Check, Sparkles, Brain, Hash, X
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { modifyNoteContent, generateNoteTags } from '../services/geminiService';

// --- Types & Utils ---
type ViewMode = 'WRITE' | 'READ' | 'SPLIT';
type AiAction = 'FIX' | 'EXPAND' | 'SUMMARIZE' | 'CYBER';

const SimpleMarkdown: React.FC<{content: string}> = ({ content }) => {
    return (
        <div className="prose prose-invert prose-p:text-gray-300 prose-headings:text-neon-blue prose-a:text-neon-purple prose-strong:text-white prose-code:bg-black/50 prose-code:text-neon-pink prose-pre:bg-black/50 prose-pre:border prose-pre:border-white/10 max-w-none">
            <ReactMarkdown>{content}</ReactMarkdown>
        </div>
    );
};

// --- Main Component ---
const Notebook = () => {
  const { notes, addNote, updateNote, deleteNote: deleteNoteContext } = useApp();
  
  // State: Navigation
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filterTag, setFilterTag] = useState<string | null>(null);
  
  // State: Editor
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('SPLIT');
  const [zenMode, setZenMode] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  
  // State: AI & Tools
  const [aiLoading, setAiLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [copied, setCopied] = useState(false);

  // Refs
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);

  // Derived
  const activeNote = notes.find(n => n.id === selectedId);
  const allTags = Array.from(new Set(notes.flatMap(n => n.tags || [])));
  
  const filteredNotes = notes.filter(n => {
      const matchesSearch = n.title.toLowerCase().includes(search.toLowerCase()) || n.content.toLowerCase().includes(search.toLowerCase());
      const matchesTag = filterTag ? n.tags?.includes(filterTag) : true;
      return matchesSearch && matchesTag;
  });

  // --- Effects ---
  useEffect(() => {
      if (activeNote) {
          setTitle(activeNote.title);
          setContent(activeNote.content);
          setTags(activeNote.tags || []);
          setIsDirty(false);
      } else {
          setTitle('');
          setContent('');
          setTags([]);
      }
  }, [activeNote]);

  // Auto-save (Debounced)
  useEffect(() => {
      if (!selectedId || !isDirty) return;
      const timer = setTimeout(() => {
          handleSave(false);
      }, 2000);
      return () => clearTimeout(timer);
  }, [title, content, tags, isDirty]);

  // --- Handlers ---

  const handleSave = (manual: boolean = true) => {
      if (selectedId) {
          updateNote(selectedId, content);
          setIsDirty(false);
      } else {
          const newId = Date.now().toString();
          addNote({
              id: newId,
              title: title || 'Untitled Protocol',
              content: content,
              updatedAt: new Date().toISOString(),
              tags: tags
          });
          setSelectedId(newId);
          setIsDirty(false);
      }
  };
  
  const createNew = () => {
      setSelectedId(null);
      setTitle('');
      setContent('');
      setTags([]);
      setIsDirty(false);
      setZenMode(false);
  };

  const deleteCurrent = () => {
      if (!selectedId) return;
      if (confirm("Delete this neural record?")) {
          deleteNoteContext(selectedId);
          createNew();
      }
  };

  // AI Functions
  const runAiAction = async (action: AiAction) => {
      if (!content) return;
      setAiLoading(true);
      let prompt = "";
      switch(action) {
          case 'FIX': prompt = "Fix grammar, spelling, and improve clarity."; break;
          case 'EXPAND': prompt = "Expand on these ideas, adding detail and depth."; break;
          case 'SUMMARIZE': prompt = "Create a concise summary (TL;DR)."; break;
          case 'CYBER': prompt = "Rewrite this in a cool, futuristic cyberpunk style."; break;
      }
      
      const result = await modifyNoteContent(content, prompt);
      if (result) {
          setContent(result);
          setIsDirty(true);
      }
      setAiLoading(false);
  };

  const autoTag = async () => {
      setAiLoading(true);
      const newTags = await generateNoteTags(content);
      setTags(prev => [...Array.from(new Set([...prev, ...newTags]))]);
      setAiLoading(false);
      setIsDirty(true);
  };

  // Voice Dictation
  const toggleDictation = () => {
      if (isListening) {
          recognitionRef.current?.stop();
          setIsListening(false);
      } else {
          const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
          if (!SpeechRecognition) {
              alert("Voice uplink not supported in this browser.");
              return;
          }
          const recognition = new SpeechRecognition();
          recognition.continuous = true;
          recognition.interimResults = true;
          
          recognition.onresult = (event: any) => {
              // Handler
          };

          recognition.onend = () => {
              setIsListening(false);
          };

          recognition.addEventListener('result', (e: any) => {
             const last = e.results[e.results.length - 1];
             if (last.isFinal) {
                 setContent(prev => prev + " " + last[0].transcript);
                 setIsDirty(true);
             }
          });

          recognition.start();
          recognitionRef.current = recognition;
          setIsListening(true);
      }
  };

  const copyToClipboard = () => {
      navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
  };

  const downloadNote = () => {
      const element = document.createElement("a");
      const file = new Blob([content], {type: 'text/markdown'});
      element.href = URL.createObjectURL(file);
      element.download = `${title.replace(/\s+/g, '_')}.md`;
      document.body.appendChild(element);
      element.click();
  };

  return (
    <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} 
        className="h-full flex gap-0 md:gap-6 relative"
    >
        {/* --- LEFT SIDEBAR (NEURAL VAULT) --- */}
        <AnimatePresence>
            {!zenMode && (
                <motion.div 
                    initial={{ width: 0, opacity: 0 }} 
                    animate={{ width: '30%', opacity: 1 }} 
                    exit={{ width: 0, opacity: 0 }}
                    className="hidden md:flex flex-col gap-4 min-w-[280px] max-w-[350px]"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between mb-2">
                        <h2 className="font-cyber font-bold text-xl text-white flex items-center gap-2">
                            <Brain className="text-neon-purple" /> NEURAL VAULT
                        </h2>
                        <button 
                            onClick={createNew} 
                            className="p-2 bg-neon-blue/20 text-neon-blue border border-neon-blue/50 rounded-lg hover:bg-neon-blue hover:text-black transition-all"
                            title="New Protocol"
                        >
                            <Plus size={20} />
                        </button>
                    </div>

                    {/* Search & Filter */}
                    <div className="space-y-3">
                        <div className="relative">
                            <Search className="absolute left-3 top-3 text-gray-500" size={16} />
                            <input 
                                className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:border-neon-blue focus:shadow-[0_0_10px_rgba(0,243,255,0.2)] outline-none transition-all"
                                placeholder="Search archives..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>
                        
                        {/* Tag Cloud */}
                        {allTags.length > 0 && (
                            <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto custom-scrollbar py-1">
                                <button 
                                    onClick={() => setFilterTag(null)}
                                    className={`px-2 py-1 rounded-md text-[10px] font-bold border transition-all ${!filterTag ? 'bg-white text-black border-white' : 'bg-black/40 text-gray-500 border-white/10 hover:border-white/30'}`}
                                >
                                    ALL
                                </button>
                                {allTags.map(tag => (
                                    <button 
                                        key={tag}
                                        onClick={() => setFilterTag(tag === filterTag ? null : tag)}
                                        className={`px-2 py-1 rounded-md text-[10px] font-bold border transition-all flex items-center gap-1 ${tag === filterTag ? 'bg-neon-purple text-white border-neon-purple' : 'bg-black/40 text-gray-500 border-white/10 hover:border-white/30'}`}
                                    >
                                        <Hash size={8} /> {tag}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Note List */}
                    <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 pr-1">
                        {filteredNotes.length === 0 && (
                            <div className="text-center text-gray-600 py-8 text-xs font-mono">
                                NO DATA FRAGMENTS FOUND
                            </div>
                        )}
                        {filteredNotes.map(note => (
                            <motion.div 
                                key={note.id}
                                layoutId={note.id}
                                onClick={() => setSelectedId(note.id)}
                                className={`p-4 rounded-xl border cursor-pointer transition-all relative group overflow-hidden ${selectedId === note.id ? 'bg-white/5 border-neon-blue shadow-[0_0_15px_rgba(0,243,255,0.1)]' : 'bg-black/20 border-white/5 hover:border-white/20 hover:bg-white/5'}`}
                            >
                                {selectedId === note.id && <div className="absolute left-0 top-0 bottom-0 w-1 bg-neon-blue" />}
                                <h3 className={`font-bold truncate text-sm mb-1 ${selectedId === note.id ? 'text-white' : 'text-gray-300'}`}>{note.title || "Untitled"}</h3>
                                <p className="text-[10px] text-gray-500 line-clamp-2 font-mono leading-relaxed">
                                    {note.content || "Empty protocol..."}
                                </p>
                                <div className="flex gap-2 mt-2">
                                    {note.tags?.slice(0,3).map(t => (
                                        <span key={t} className="text-[9px] bg-white/5 px-1.5 py-0.5 rounded text-gray-400">{t}</span>
                                    ))}
                                </div>
                                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <div className="w-2 h-2 bg-neon-pink rounded-full animate-pulse" />
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>

        {/* --- EDITOR AREA (CORTEX) --- */}
        <div className="flex-1 flex flex-col h-[calc(100vh-100px)] glass-panel rounded-3xl border border-white/10 overflow-hidden relative">
            
            {selectedId ? (
                <>
                    {/* Toolbar */}
                    <div className="h-16 border-b border-white/10 flex items-center justify-between px-4 bg-black/20 backdrop-blur-md shrink-0 z-20">
                        
                        <div className="flex items-center gap-3 flex-1 mr-4">
                            <button onClick={() => setZenMode(!zenMode)} className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors hidden md:block" title="Toggle Zen Mode">
                                {zenMode ? <Minimize size={18} /> : <Maximize size={18} />}
                            </button>
                            <button onClick={() => setSelectedId(null)} className="md:hidden p-2 hover:bg-white/10 rounded-lg text-gray-400">
                                <ArrowLeft size={18} />
                            </button>
                            
                            <div className="h-6 w-[1px] bg-white/10 mx-1" />

                            <input 
                                value={title}
                                onChange={e => { setTitle(e.target.value); setIsDirty(true); }}
                                className="bg-transparent font-bold text-lg outline-none text-white w-full placeholder:text-gray-600 font-cyber"
                                placeholder="PROTOCOL TITLE..."
                            />
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="hidden lg:flex bg-black/40 rounded-lg p-1 border border-white/10">
                                <button onClick={() => setViewMode('WRITE')} className={`px-3 py-1.5 rounded text-[10px] font-bold transition-all flex items-center gap-1 ${viewMode==='WRITE' ? 'bg-neon-blue text-black' : 'text-gray-400 hover:text-white'}`}><FileText size={12} /> EDIT</button>
                                <button onClick={() => setViewMode('SPLIT')} className={`px-3 py-1.5 rounded text-[10px] font-bold transition-all flex items-center gap-1 ${viewMode==='SPLIT' ? 'bg-neon-purple text-white' : 'text-gray-400 hover:text-white'}`}><Split size={12} /> SPLIT</button>
                                <button onClick={() => setViewMode('READ')} className={`px-3 py-1.5 rounded text-[10px] font-bold transition-all flex items-center gap-1 ${viewMode==='READ' ? 'bg-green-500 text-black' : 'text-gray-400 hover:text-white'}`}><BookOpen size={12} /> READ</button>
                            </div>

                            <div className="h-6 w-[1px] bg-white/10 mx-2" />

                            <button onClick={() => handleSave(true)} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${isDirty ? 'bg-neon-blue text-black shadow-[0_0_10px_#00f3ff]' : 'bg-white/5 text-gray-400'}`}>
                                <Save size={14} /> <span className="hidden sm:inline">SAVE</span>
                            </button>
                            <button onClick={deleteCurrent} className="p-2 hover:bg-red-500/20 hover:text-red-500 rounded-lg text-gray-400 transition-colors" title="Delete Protocol">
                                <Trash2 size={14} />
                            </button>
                        </div>
                    </div>

                    {/* Secondary Toolbar (Tools) */}
                    <div className="h-12 border-b border-white/5 flex items-center justify-between px-4 bg-black/10 overflow-x-auto custom-scrollbar shrink-0 gap-4">
                        <div className="flex items-center gap-1">
                            <span className="text-[10px] font-bold text-gray-500 uppercase mr-2 tracking-wider flex items-center gap-1"><Sparkles size={10} /> AI Ops:</span>
                            <button onClick={() => runAiAction('FIX')} disabled={aiLoading} className="px-3 py-1 rounded hover:bg-white/10 text-xs text-gray-300 hover:text-neon-blue transition-colors flex items-center gap-1 disabled:opacity-50">
                                <Wand2 size={12} /> Fix
                            </button>
                            <button onClick={() => runAiAction('EXPAND')} disabled={aiLoading} className="px-3 py-1 rounded hover:bg-white/10 text-xs text-gray-300 hover:text-neon-purple transition-colors flex items-center gap-1 disabled:opacity-50">
                                <Maximize size={12} /> Expand
                            </button>
                            <button onClick={() => runAiAction('SUMMARIZE')} disabled={aiLoading} className="px-3 py-1 rounded hover:bg-white/10 text-xs text-gray-300 hover:text-green-400 transition-colors flex items-center gap-1 disabled:opacity-50">
                                <Minimize size={12} /> Shorten
                            </button>
                            <button onClick={() => runAiAction('CYBER')} disabled={aiLoading} className="px-3 py-1 rounded hover:bg-white/10 text-xs text-gray-300 hover:text-neon-pink transition-colors flex items-center gap-1 disabled:opacity-50">
                                <Monitor size={12} /> Cyber-ify
                            </button>
                        </div>

                        <div className="flex items-center gap-1">
                            <button onClick={autoTag} disabled={aiLoading} className="p-1.5 rounded hover:bg-white/10 text-gray-400 hover:text-neon-blue transition-colors" title="Auto Tag">
                                <Tag size={14} />
                            </button>
                            <button onClick={toggleDictation} className={`p-1.5 rounded transition-colors ${isListening ? 'bg-red-500 text-white animate-pulse' : 'hover:bg-white/10 text-gray-400 hover:text-white'}`} title="Dictation">
                                {isListening ? <MicOff size={14} /> : <Mic size={14} />}
                            </button>
                            <div className="h-4 w-[1px] bg-white/10 mx-1" />
                            <button onClick={copyToClipboard} className="p-1.5 rounded hover:bg-white/10 text-gray-400 hover:text-green-400 transition-colors" title="Copy">
                                {copied ? <Check size={14} /> : <Copy size={14} />}
                            </button>
                            <button onClick={downloadNote} className="p-1.5 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors" title="Download">
                                <Download size={14} />
                            </button>
                        </div>
                    </div>

                    {/* Tags Input Area */}
                    <div className="px-4 py-2 flex flex-wrap gap-2 bg-black/20 border-b border-white/5 items-center min-h-[40px]">
                        <Hash size={12} className="text-gray-600" />
                        {tags.map((tag, i) => (
                            <span key={i} className="text-[10px] bg-neon-blue/10 text-neon-blue border border-neon-blue/30 px-2 py-0.5 rounded flex items-center gap-1 group cursor-default">
                                {tag}
                                <button onClick={() => {
                                    setTags(tags.filter((_, idx) => idx !== i));
                                    setIsDirty(true);
                                }} className="hover:text-white"><X size={8} /></button>
                            </span>
                        ))}
                        <input 
                            placeholder="Add tag..."
                            className="bg-transparent text-xs outline-none text-gray-400 placeholder:text-gray-700 min-w-[60px]"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    const val = e.currentTarget.value.trim();
                                    if (val && !tags.includes(val)) {
                                        setTags([...tags, val]);
                                        setIsDirty(true);
                                        e.currentTarget.value = '';
                                    }
                                }
                            }}
                        />
                    </div>

                    {/* Editor Body */}
                    <div className="flex-1 flex overflow-hidden relative">
                        {/* AI Loading Overlay */}
                        <AnimatePresence>
                            {aiLoading && (
                                <motion.div 
                                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                    className="absolute inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center"
                                >
                                    <div className="flex flex-col items-center gap-4">
                                        <div className="w-12 h-12 border-4 border-neon-purple border-t-transparent rounded-full animate-spin" />
                                        <div className="text-neon-purple font-cyber animate-pulse">NEURAL PROCESSING...</div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Write Pane */}
                        {(viewMode === 'WRITE' || viewMode === 'SPLIT') && (
                            <textarea
                                ref={textareaRef}
                                value={content}
                                onChange={e => { setContent(e.target.value); setIsDirty(true); }}
                                className={`flex-1 bg-black/20 p-6 outline-none resize-none font-mono text-sm text-gray-300 leading-relaxed selection:bg-neon-blue/30 selection:text-white custom-scrollbar ${viewMode === 'SPLIT' ? 'w-1/2 border-r border-white/10' : 'w-full'}`}
                                placeholder="// Initialize Protocol..."
                                spellCheck={false}
                            />
                        )}

                        {/* Preview Pane */}
                        {(viewMode === 'READ' || viewMode === 'SPLIT') && (
                            <div className={`flex-1 bg-black/10 p-6 overflow-y-auto custom-scrollbar ${viewMode === 'SPLIT' ? 'w-1/2' : 'w-full'}`}>
                                <SimpleMarkdown content={content} />
                            </div>
                        )}
                    </div>

                    {/* Footer Status */}
                    <div className="h-8 bg-black/40 border-t border-white/10 flex items-center justify-between px-4 text-[10px] font-mono text-gray-500">
                        <div className="flex gap-4">
                            <span>CHARS: {content.length}</span>
                            <span>WORDS: {content.split(/\s+/).filter(Boolean).length}</span>
                        </div>
                        <div className="flex gap-2 items-center">
                            {isDirty ? <span className="text-orange-400 flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" /> UNSAVED</span> : <span className="text-green-500 flex items-center gap-1"><Check size={10} /> SAVED</span>}
                        </div>
                    </div>
                </>
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-600 gap-6 relative overflow-hidden">
                     <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-neon-blue/5 to-transparent animate-pulse-slow pointer-events-none" />
                     <div className="w-24 h-24 rounded-2xl bg-black/40 border border-white/5 flex items-center justify-center shadow-[0_0_30px_rgba(0,0,0,0.5)]">
                        <FileText size={48} className="opacity-50" />
                     </div>
                     <div className="text-center z-10">
                        <h2 className="text-2xl font-bold font-cyber text-white mb-2">CORTEX EDITOR STANDBY</h2>
                        <p className="text-sm max-w-xs mx-auto">Select a data fragment from the vault or initialize a new protocol.</p>
                     </div>
                     <button onClick={createNew} className="px-6 py-3 bg-neon-blue text-black font-bold rounded-full hover:shadow-[0_0_20px_#00f3ff] transition-all z-10 flex items-center gap-2">
                        <Plus size={18} /> INITIALIZE
                     </button>
                </div>
            )}
        </div>
    </motion.div>
  );
};

export default Notebook;