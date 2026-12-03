import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

// Visitors can turn the site's animation off from the header (WCAG 2.2.2: anything that moves
// for more than five seconds needs a way to pause it). Defaults to the system setting and is
// remembered in this browser.
const MotionPreference = createContext({ reduced: false, explicit: false, toggle: () => {} });
export const useMotionPreference = () => useContext(MotionPreference);

const systemPrefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const MotionPreferenceProvider = ({ children }) => {
  // explicit: the visitor clicked the switch, so their choice beats the system setting
  const [explicit, setExplicit] = useState(() => {
    try { return ['reduced', 'full'].includes(localStorage.getItem('motion')); } catch { return false; }
  });
  const [reduced, setReduced] = useState(() => {
    try {
      const saved = localStorage.getItem('motion');
      if (saved === 'reduced') return true;
      if (saved === 'full') return false;
    } catch { /* storage unavailable */ }
    return systemPrefersReduced();
  });

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduced);
    document.documentElement.classList.toggle('motion-on', !reduced && explicit);
  }, [reduced, explicit]);

  const toggle = useCallback(() => {
    setExplicit(true);
    setReduced((r) => {
      try { localStorage.setItem('motion', r ? 'full' : 'reduced'); } catch { /* ignore */ }
      return !r;
    });
  }, []);

  return <MotionPreference.Provider value={{ reduced, explicit, toggle }}>{children}</MotionPreference.Provider>;
};
