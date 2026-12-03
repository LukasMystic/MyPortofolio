// Shared motion system. One easing curve and a few building blocks, used everywhere, so the
// site moves as one piece. MotionConfig reducedMotion="user" (App.jsx) turns transforms off for
// visitors who ask their system for less motion.
import React, { useEffect, useRef } from 'react';
import {
  motion, animate, useInView, useMotionValue, useReducedMotionConfig, useScroll, useSpring, useTransform,
} from 'framer-motion';

import { EASE } from './motionTokens';

// Fades and lifts its children into place the first time they scroll into view.
export const Reveal = ({ children, delay = 0, y = 28, className = '', as = 'div', ...rest }) => {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.8, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </Tag>
  );
};

// A parent that staggers its <StaggerItem> children in when it enters the viewport.
export const Stagger = ({ children, className = '', gap = 0.07, as = 'div' }) => {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap } } }}
    >
      {children}
    </Tag>
  );
};

const itemVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.7, ease: EASE } },
};

export const StaggerItem = ({ children, className = '', as = 'div', ...rest }) => {
  const Tag = motion[as];
  return <Tag className={className} variants={itemVariants} {...rest}>{children}</Tag>;
};

// Splits a line into words that rise out of a mask, one after another.
// With inView, it waits until the line scrolls into view (for section titles).
export const SplitWords = ({ text, delay = 0, className = '', children, inView = false }) => {
  const words = text.split(' ');
  const play = inView
    ? { whileInView: { y: '0%', rotate: 0 }, viewport: { once: true, margin: '0px 0px -10% 0px' } }
    : { animate: { y: '0%', rotate: 0 } };
  return (
    <span className={`block [text-wrap:balance] ${className}`}>
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: '110%', rotate: 4 }}
            {...play}
            transition={{ duration: 0.9, ease: EASE, delay: delay + i * 0.06 }}
          >
            {w}
            {i < words.length - 1 ? ' ' : children}
          </motion.span>
        </span>
      ))}
    </span>
  );
};

// Counts up to `to` when scrolled into view.
export const CountUp = ({ to, decimals = 0, duration = 1.6, className = '' }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const reduce = useReducedMotionConfig(); // follows MotionConfig, so the header switch wins
  useEffect(() => {
    if (!inView || !ref.current) return undefined;
    if (reduce) { ref.current.textContent = to.toFixed(decimals); return undefined; }
    const controls = animate(0, to, {
      duration,
      ease: EASE,
      onUpdate: (v) => { if (ref.current) ref.current.textContent = v.toFixed(decimals); },
    });
    return () => controls.stop();
  }, [inView, to, decimals, duration, reduce]);
  return <span ref={ref} className={`tabular-nums ${className}`}>{(0).toFixed(decimals)}</span>;
};

// A card that tilts toward the pointer in 3D. Children get the pointer position as CSS
// variables (--mx, --my, 0–100%) for glare effects.
export const TiltCard = ({ children, className = '', max = 7 }) => {
  const ref = useRef(null);
  const reduce = useReducedMotionConfig();
  const rx = useSpring(useMotionValue(0), { stiffness: 220, damping: 20 });
  const ry = useSpring(useMotionValue(0), { stiffness: 220, damping: 20 });
  const onMove = (e) => {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * max * 2);
    rx.set(-(py - 0.5) * max * 2);
    ref.current.style.setProperty('--mx', `${px * 100}%`);
    ref.current.style.setProperty('--my', `${py * 100}%`);
  };
  const onLeave = () => { rx.set(0); ry.set(0); };
  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// Thin bar under the header that fills as you scroll, in the three track colours.
export const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-app via-research to-web dark:from-app-dark dark:via-research-dark dark:to-web-dark"
    />
  );
};

// Moves its child at a different speed from the page while it scrolls past.
export const Parallax = ({ children, distance = 60, className = '' }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [distance, -distance]);
  return <motion.div ref={ref} style={{ y }} className={className}>{children}</motion.div>;
};
