import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useMotionPreference } from '../context/MotionPreference';

const finePointer = () => typeof window !== 'undefined' && window.matchMedia?.('(pointer: fine)').matches;

// Any element with the class "magnetic" leans toward the pointer while it hovers.
// One delegated listener for the whole page, so buttons need no extra wiring.
export const MagneticEffect = () => {
  const { reduced } = useMotionPreference();
  useEffect(() => {
    if (reduced || !finePointer()) return undefined;
    let current = null;
    const reset = (el) => { if (el) el.style.translate = ''; };
    const onMove = (e) => {
      const el = e.target.closest?.('.magnetic');
      if (el !== current) { reset(current); current = el; }
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.25;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.35;
      el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
    };
    const onLeave = () => { reset(current); current = null; };
    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      reset(current);
    };
  }, [reduced]);
  return null;
};

// A soft ring that trails the pointer and swells over links and buttons. Decorative only:
// the normal cursor stays visible, and it is off for touch screens and reduced motion.
export const CursorRing = () => {
  const { reduced } = useMotionPreference();
  const [enabled, setEnabled] = useState(false);
  const [state, setState] = useState('idle'); // idle | link | hidden
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.4 });

  useEffect(() => { setEnabled(!reduced && finePointer()); }, [reduced]);
  useEffect(() => {
    if (!enabled) return undefined;
    const onMove = (e) => {
      x.set(e.clientX); y.set(e.clientY);
      const t = e.target;
      setState(t.closest?.('[data-cursor="none"]') ? 'hidden' : t.closest?.('a, button, [role="button"], input, textarea, select, label') ? 'link' : 'idle');
    };
    const onLeave = () => setState('hidden');
    document.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      document.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;
  return (
    <motion.div
      aria-hidden
      style={{ x: sx, y: sy }}
      className="pointer-events-none fixed left-0 top-0 z-[70] -ml-4 -mt-4 h-8 w-8 rounded-full border border-research/60 mix-blend-multiply dark:border-research-dark/70 dark:mix-blend-screen"
      animate={{
        scale: state === 'link' ? 1.8 : state === 'hidden' ? 0 : 1,
        backgroundColor: state === 'link' ? 'rgba(70,70,216,0.10)' : 'rgba(70,70,216,0)',
      }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
    />
  );
};
