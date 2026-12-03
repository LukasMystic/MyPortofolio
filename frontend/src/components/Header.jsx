import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { useContent } from '../context/ContentContext';
import { useMotionPreference } from '../context/MotionPreference';
import { EASE } from './motionTokens';

const NAV = [
  { label: 'Work', to: '/#work', section: 'work' },
  { label: 'Research', to: '/#research', section: 'research' },
  { label: 'Experience', to: '/#experience', section: 'experience' },
  { label: 'All projects', to: '/projects', path: '/projects' },
  { label: 'Contact', to: '/contact', path: '/contact' },
];

// Light/dark theme, remembered per browser, defaulting to the system setting.
const useTheme = () => {
  const getPreferred = () => {
    try {
      const stored = localStorage.getItem('theme');
      if (stored === 'light' || stored === 'dark') return stored;
    } catch { /* storage unavailable */ }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  };
  const [theme, setTheme] = useState(getPreferred);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try { localStorage.setItem('theme', theme); } catch { /* ignore */ }
  }, [theme]);
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))];
};

const iconBtn = 'relative inline-flex h-9 w-9 items-center justify-center rounded-full text-graphite hover:bg-surface hover:text-ink dark:text-graphite-dark dark:hover:bg-surface-dark dark:hover:text-ink-dark';

const ThemeToggle = () => {
  const [theme, toggle] = useTheme();
  const dark = theme === 'dark';
  return (
    <button type="button" onClick={toggle} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} className={iconBtn}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.svg
          key={dark ? 'sun' : 'moon'}
          initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
          transition={{ duration: 0.3, ease: EASE }}
          className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden
        >
          {dark ? (
            <>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" strokeLinecap="round" />
            </>
          ) : (
            <path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z" strokeLinejoin="round" />
          )}
        </motion.svg>
      </AnimatePresence>
    </button>
  );
};

// Pauses every animation on the site, including the moving cover wall.
const MotionToggle = () => {
  const { reduced, toggle } = useMotionPreference();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={reduced}
      aria-label={reduced ? 'Turn animations on' : 'Turn animations off'}
      title={reduced ? 'Animations off' : 'Animations on'}
      className={iconBtn}
    >
      <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
        {reduced ? <path d="M8 5v14l11-7z" strokeLinejoin="round" /> : <path d="M9 5v14M15 5v14" />}
      </svg>
    </button>
  );
};

// Which home section is on screen, so the nav can mark it.
const useActiveSection = (enabled) => {
  const [active, setActive] = useState(null);
  useEffect(() => {
    if (!enabled) { setActive(null); return undefined; }
    const ids = NAV.filter((n) => n.section).map((n) => n.section);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    const t = setTimeout(() => ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); }), 300);
    return () => { clearTimeout(t); io.disconnect(); };
  }, [enabled]);
  return active;
};

const Header = ({ isAuthenticated, onLogout }) => {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState(null);
  const { content } = useContent();
  const location = useLocation();
  const menuButton = useRef(null);
  const firstLink = useRef(null);
  const name = content?.cv?.fullName || 'Stanley Pratama Teguh';
  const active = useActiveSection(location.pathname === '/');

  // Hide on the way down, come back on the way up.
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 8);
    setHidden(y > 160 && y > prev + 4 && !open);
    if (y < prev - 4) setHidden(false);
  });

  useEffect(() => setOpen(false), [location.pathname, location.hash]);
  useEffect(() => {
    if (!open) return undefined;
    firstLink.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); menuButton.current?.focus(); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const isCurrent = (item) => (item.path ? location.pathname.startsWith(item.path) : location.pathname === '/' && active === item.section);

  return (
    <motion.header
      animate={{ y: hidden ? '-100%' : '0%' }}
      transition={{ duration: 0.35, ease: EASE }}
      onFocusCapture={() => setHidden(false)}
      className={`sticky top-0 z-40 backdrop-blur-xl backdrop-saturate-150 transition-colors ${
        scrolled || open
          ? 'bg-paper/80 border-b border-hairline/70 dark:bg-paper-dark/75 dark:border-hairline-dark'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-14 max-w-page items-center justify-between gap-4 px-5 sm:px-8">
        <Link to="/" className="group text-[15px] font-semibold tracking-heading text-ink dark:text-ink-dark">
          <span className="inline-block transition-transform duration-300 group-hover:-translate-y-px">{name}</span>
        </Link>

        <nav aria-label="Main" className="hidden md:block" onPointerLeave={() => setHovered(null)}>
          <ul className="flex items-center gap-1">
            {NAV.map((item) => {
              const current = isCurrent(item);
              return (
                <li key={item.label} className="relative" onPointerEnter={() => setHovered(item.label)}>
                  {(hovered ?? (current ? item.label : null)) === item.label && (
                    <motion.span layoutId="nav-pill" transition={{ type: 'spring', stiffness: 450, damping: 35 }} className="absolute inset-0 rounded-full bg-surface dark:bg-surface-dark" />
                  )}
                  <Link
                    to={item.to}
                    aria-current={current ? (item.path ? 'page' : 'location') : undefined}
                    className={`relative block rounded-full px-3 py-1.5 text-[14px] transition-colors ${
                      current ? 'font-medium text-ink dark:text-ink-dark' : 'text-ink/75 hover:text-ink dark:text-ink-dark/75 dark:hover:text-ink-dark'
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            {isAuthenticated && (
              <li><NavLink to="/admin" className="relative block rounded-full px-3 py-1.5 text-[14px] text-ink/75 hover:text-ink dark:text-ink-dark/75">Admin</NavLink></li>
            )}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <MotionToggle />
          <ThemeToggle />
          {isAuthenticated && (
            <button onClick={onLogout} className="hidden md:inline-flex btn-quiet !py-1.5 !px-3.5 text-[14px]">Log out</button>
          )}
          <button
            ref={menuButton}
            type="button"
            className={`${iconBtn} md:hidden`}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
              <motion.path initial={false} d={open ? 'M6 6L18 18' : 'M4 8L20 8'} animate={{ d: open ? 'M6 6L18 18' : 'M4 8L20 8' }} transition={{ duration: 0.3, ease: EASE }} />
              <motion.path initial={false} d={open ? 'M18 6L6 18' : 'M4 16L20 16'} animate={{ d: open ? 'M18 6L6 18' : 'M4 16L20 16' }} transition={{ duration: 0.3, ease: EASE }} />
            </svg>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Main"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="overflow-hidden border-t border-hairline/70 md:hidden dark:border-hairline-dark"
          >
            <ul className="px-5 pb-6 pt-2">
              {NAV.map((item, i) => (
                <motion.li
                  key={item.label}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, ease: EASE, delay: 0.05 + i * 0.05 }}
                >
                  <Link
                    ref={i === 0 ? firstLink : undefined}
                    to={item.to}
                    aria-current={isCurrent(item) ? 'page' : undefined}
                    className="block border-b border-hairline/60 py-3.5 text-[24px] font-semibold tracking-heading dark:border-hairline-dark"
                  >
                    {item.label}
                  </Link>
                </motion.li>
              ))}
            </ul>
            {isAuthenticated && (
              <div className="flex gap-2 px-5 pb-6">
                <Link to="/admin" className="btn-quiet">Admin</Link>
                <button onClick={onLogout} className="btn-quiet">Log out</button>
              </div>
            )}
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

export default Header;
