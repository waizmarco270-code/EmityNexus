import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Map, Calendar, Book, Box, Settings, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../contexts/AppContext';

const NavItem = ({ to, icon: Icon, label, active }: any) => (
  <Link to={to}>
    <div className={`relative group flex flex-col items-center p-3 my-2 rounded-xl transition-all duration-300 ${active ? 'text-neon-blue bg-neon-glass' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
      <Icon size={24} className={`mb-1 transition-transform duration-300 group-hover:scale-110 ${active ? 'drop-shadow-[0_0_5px_rgba(0,243,255,0.5)]' : ''}`} />
      <span className="text-[10px] font-cyber tracking-wider uppercase">{label}</span>
      {active && (
        <motion.div layoutId="nav-glow" className="absolute inset-0 rounded-xl bg-neon-blue/10 border border-neon-blue/30 shadow-[0_0_15px_rgba(0,243,255,0.2)]" />
      )}
    </div>
  </Link>
);

const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const { user } = useApp();

  return (
    <div className="flex h-screen bg-neon-dark overflow-hidden">
      {/* Ambient Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
         <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-neon-purple/20 rounded-full blur-[120px] animate-pulse-slow" />
         <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-neon-blue/10 rounded-full blur-[100px] animate-float" />
      </div>

      {/* Sidebar */}
      <motion.nav 
        initial={{ x: -100 }} animate={{ x: 0 }} 
        className="relative z-50 w-24 h-full border-r border-white/10 glass-panel flex flex-col items-center py-6"
      >
        <div className="mb-8">
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-neon-blue to-neon-purple flex items-center justify-center shadow-lg shadow-neon-purple/30">
                <Sparkles className="text-white" size={24} />
            </div>
        </div>

        <div className="flex-1 w-full px-2 space-y-2">
          <NavItem to="/" icon={LayoutDashboard} label="Home" active={location.pathname === '/'} />
          <NavItem to="/roadmaps" icon={Map} label="Maps" active={location.pathname === '/roadmaps'} />
          <NavItem to="/planner" icon={Calendar} label="Plan" active={location.pathname === '/planner'} />
          <NavItem to="/notebook" icon={Book} label="Notes" active={location.pathname === '/notebook'} />
          <NavItem to="/tools" icon={Box} label="Tools" active={location.pathname === '/tools'} />
        </div>

        <div className="mt-auto mb-4">
           <NavItem to="/settings" icon={Settings} label="Set" active={location.pathname === '/settings'} />
           <div className="w-10 h-10 mt-4 rounded-full bg-gray-800 border border-white/20 flex items-center justify-center text-xs font-bold">
             {user.level}
           </div>
        </div>
      </motion.nav>

      {/* Main Content */}
      <main className="relative z-10 flex-1 h-full overflow-y-auto p-6 md:p-10 scroll-smooth">
         {children}
      </main>
    </div>
  );
};

export default MainLayout;