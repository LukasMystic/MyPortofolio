import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { SiteSkeleton } from '../components/LoadingSpinner';

// Loads the CV and projects once and shares them with every page.
const ContentContext = createContext({ content: null });

export const useContent = () => useContext(ContentContext);

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

export const ContentProvider = ({ children }) => {
  const [content, setContent] = useState(null);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setError(false);
    try {
      const [cvRes, projectsRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/cv`),
        axios.get(`${API_BASE_URL}/api/projects`),
      ]);
      setContent({
        cv: cvRes.data,
        projects: projectsRes.data,
        featuredProjects: projectsRes.data.filter((p) => p.isFeatured).slice(0, 6),
      });
    } catch (err) {
      console.error('Failed to load site content:', err);
      setError(true);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (error) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="text-3xl font-semibold tracking-heading">The portfolio couldn't load</h1>
        <p className="max-w-md text-[17px] muted">The server didn't respond. Check your connection and try again.</p>
        <button type="button" onClick={load} className="btn-primary magnetic">Try again</button>
      </main>
    );
  }

  if (!content) return <SiteSkeleton />;

  return <ContentContext.Provider value={{ content, reload: load }}>{children}</ContentContext.Provider>;
};
