import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ScrollProgress } from './components/motion';
import { EASE } from './components/motionTokens';
import axios from 'axios';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import ProjectsPage from './pages/ProjectsPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import AdminPage from './pages/AdminPage';
import EditProjectPage from './pages/EditProjectPage';
import ManageCvPage from './pages/ManageCvPage';
import LoginPage from './pages/LoginPage';
import ProtectedRoute from './components/ProtectedRoute';
import ContactPage from './pages/ContactPage';
import { ContentProvider } from './context/ContentContext';
import { MotionPreferenceProvider, useMotionPreference } from './context/MotionPreference';
import { CursorRing, MagneticEffect } from './components/Interactions';
import CtaBand from './components/CtaBand';
import GamePage from './pages/GamePage';
import NotFoundPage from './pages/NotFoundPage';

// Pages that keep their own older layout get the site's page margins.
const Padded = ({ children }) => (
  <div className="mx-auto w-full max-w-page px-5 py-10 sm:px-8">{children}</div>
);

// Framer Motion follows the visitor's choice from the header toggle (or their system setting).
const MotionSettings = ({ children }) => {
  const { reduced, explicit } = useMotionPreference();
  const mode = reduced ? 'always' : explicit ? 'never' : 'user';
  return <MotionConfig reducedMotion={mode}>{children}</MotionConfig>;
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);
  
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    delete axios.defaults.headers.common['Authorization'];
    setIsAuthenticated(false);
    navigate('/');
  };

  if (loading) return null;

  return (
    <MotionPreferenceProvider>
    <MotionSettings>
    <ContentProvider>
      <ScrollProgress />
      <MagneticEffect />
      <CursorRing />
      <div className="min-h-screen flex flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] btn-primary">Skip to content</a>
        <Header isAuthenticated={isAuthenticated} onLogout={handleLogout} />

        <main id="main" className="flex-grow">
          {/* Pages cross-fade and rise slightly when the route changes */}
          <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo(0, 0)}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } }}
            exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }}
          >
          <Routes location={location}>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/project/:id" element={<ProjectDetailPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/games" element={<Padded><GamePage /></Padded>} />
            <Route path="/login" element={<Padded><LoginPage setAuth={setIsAuthenticated} /></Padded>} />
            
            {/* Protected Admin Routes */}
            <Route element={<ProtectedRoute isAuthenticated={isAuthenticated} />}>
              <Route path="/admin" element={<Padded><AdminPage /></Padded>} />
              <Route path="/admin/cv" element={<Padded><ManageCvPage /></Padded>} />
              <Route path="/admin/project/new" element={<Padded><EditProjectPage /></Padded>} />
              <Route path="/admin/project/edit/:id" element={<Padded><EditProjectPage /></Padded>} />
            </Route>

            {/* Catch-all 404 Route */}
            <Route path="*" element={<Padded><NotFoundPage /></Padded>} />
          </Routes>
          </motion.div>
          </AnimatePresence>
        </main>
        <CtaBand />
        <Footer />
      </div>
    </ContentProvider>
    </MotionSettings>
    </MotionPreferenceProvider>
  );
}

export default App;
