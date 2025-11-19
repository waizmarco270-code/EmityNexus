
import React from 'react';
import { HashRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AppProvider, useApp } from './contexts/AppContext';
import Dashboard from './pages/Dashboard';
import Roadmaps from './pages/Roadmaps';
import Planner from './pages/Planner';
import Notebook from './pages/Notebook';
import Tools from './pages/Tools';
import Settings from './pages/Settings';
import Onboarding from './pages/Onboarding';
import MainLayout from './components/MainLayout';

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/roadmaps" element={<Roadmaps />} />
        <Route path="/planner" element={<Planner />} />
        <Route path="/notebook" element={<Notebook />} />
        <Route path="/tools" element={<Tools />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </AnimatePresence>
  );
};

const AppContent = () => {
  const { user } = useApp();

  // Show Onboarding if user hasn't completed it
  if (!user.hasOnboarded) {
    return <Onboarding />;
  }

  return (
    <div className="min-h-screen text-white selection:bg-neon-purple selection:text-white">
      <MainLayout>
        <AnimatedRoutes />
      </MainLayout>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <Router>
        <AppContent />
      </Router>
    </AppProvider>
  );
};

export default App;
