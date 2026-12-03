import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { useContent } from '../context/ContentContext';
import { useMotionPreference } from '../context/MotionPreference';
import { EASE } from './motionTokens';

// Sections of the home page and the other pages. Contact is the button on the right.
const NAV = [
  { label: 'Work', to: '/#work', section: 'work' },
  { label: 'Research', to: '/#research', section: 'research' },
  { label: 'Experience', to: '/#experience', section: 'experience' },
  { label: 'Projects', to: '/projects', path: '/projects' },
];

const CV_FILES = [
  { label: 'iOS CV', href: '/cv/Stanley_Pratama_Teguh_iOS_CV.pdf', aria: 'Download iOS developer CV (PDF)' },
  { label: 'AI and data CV', href: '/cv/Stanley_Pratama_Teguh_AI_Data_CV.pdf', aria: 'Download AI and data CV (PDF)' },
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

const iconBtn = 'relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-graphite hover:bg-surface hover:text-ink dark:text-graphite-dark dark:hover:bg-surface-dark dark:hover:text-ink-dark';

const ThemeToggle = () => {
  const [theme, toggle] = useTheme();
  const dark = theme === 'dark';
  return (
    <button type="button" onClick={toggle} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'} className={iconBtn}>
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

// Pauses every animation on the site, including the moving cover wall (WCAG 2.2.2).
const MotionToggle = ({ className = '' }) => {
  const { reduced, toggle } = useMotionPreference();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={reduced}
      aria-label={reduced ? 'Turn animations on' : 'Turn animations off'}
      title={reduced ? 'Animations off' : 'Animations on'}
      className={`${iconBtn} ${className}`}
    >
      <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
        {reduced ? <path d="M8 5v14l11-7z" strokeLinejoin="round" /> : <path d="M9 5v14M15 5v14" />}
      </svg>
    </button>
  );
};

// The same setting as a labelled switch, for the phone menu.
const MotionSwitch = () => {
  const { reduced, toggle } = useMotionPreference();
  return (
    <button type="button" role="switch" aria-checked={!reduced} onClick={toggle} className="flex w-full items-center justify-between py-3 text-[17px]">
      Animations
      <span className={`relative h-[30px] w-[50px] rounded-full transition-colors ${reduced ? 'bg-hairline dark:bg-hairline-dark' : 'bg-ink dark:bg-ink-dark'}`} aria-hidden>
        <span className={`absolute top-[3px] h-6 w-6 rounded-full bg-white shadow transition-all dark:bg-black ${reduced ? 'left-[3px]' : 'left-[23px]'}`} />
      </span>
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
  const sheet = useRef(null);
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

  // Close the phone menu on navigation, and when the window grows past the phone layout.
  useEffect(() => setOpen(false), [location.pathname, location.hash]);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = (e) => e.matches && setOpen(false);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // While the menu is open: no page scrolling behind it, Esc closes it, Tab stays inside.
  useEffect(() => {
    if (!open) return undefined;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    sheet.current?.querySelector('a, button')?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') { setOpen(false); menuButton.current?.focus(); return; }
      if (e.key !== 'Tab' || !sheet.current) return;
      const els = [menuButton.current, ...sheet.current.querySelectorAll('a[href], button')];
      const [first, last] = [els[0], els[els.length - 1]];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = overflow; document.removeEventListener('keydown', onKey); };
  }, [open]);

  const isCurrent = (item) => (item.path ? location.pathname.startsWith(item.path) : location.pathname === '/' && active === item.section);
  const onContact = location.pathname === '/contact';
  const pill = hovered ?? NAV.find(isCurrent)?.label ?? null;

  return (
    <motion.header
      animate={{ y: hidden ? '-100%' : '0%' }}
      transition={{ duration: 0.35, ease: EASE }}
      onFocusCapture={() => setHidden(false)}
      className={`sticky top-0 z-40 transition-colors ${
        scrolled || open
          ? 'border-b border-hairline/70 bg-paper/80 backdrop-blur-xl backdrop-saturate-150 dark:border-hairline-dark dark:bg-paper-dark/75'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      {/* Three columns so the links sit in the true centre, whatever the name and buttons measure. */}
      <div className="mx-auto grid h-14 max-w-page grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 sm:px-8 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:h-16">
        <Link to="/" className="group min-w-0 justify-self-start" aria-label={`${name}, home`}>
          <span className="block truncate text-[15px] font-semibold tracking-heading text-ink transition-transform duration-300 group-hover:-translate-y-px dark:text-ink-dark">
            {name}
          </span>
        </Link>

        <nav aria-label="Main" className="hidden md:block" onPointerLeave={() => setHovered(null)}>
          <ul className="flex items-center rounded-full p-1 ring-1 ring-inset ring-hairline/70 dark:ring-hairline-dark">
            {[...NAV, ...(isAuthenticated ? [{ label: 'Admin', to: '/admin', path: '/admin' }] : [])].map((item) => {
              const current = isCurrent(item);
              return (
                <li key={item.label} className="relative" onPointerEnter={() => setHovered(item.label)}>
                  {pill === item.label && (
                    <motion.span layoutId="nav-pill" transition={{ type: 'spring', stiffness: 450, damping: 35 }} className="absolute inset-0 rounded-full bg-surface dark:bg-surface-dark" />
                  )}
                  <Link
                    to={item.to}
                    aria-current={current ? (item.path ? 'page' : 'location') : undefined}
                    className={`relative block whitespace-nowrap rounded-full px-3.5 py-1.5 text-[14px] transition-colors lg:px-4 ${
                      current ? 'font-medium text-ink dark:text-ink-dark' : 'text-ink/70 hover:text-ink dark:text-ink-dark/70 dark:hover:text-ink-dark'
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center justify-self-end gap-0.5 sm:gap-1">
          <MotionToggle className="hidden md:inline-flex" />
          <ThemeToggle />
          {isAuthenticated && (
            <button type="button" onClick={onLogout} aria-label="Log out" title="Log out" className={`${iconBtn} hidden md:inline-flex`}>
              <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3M10 16l4-4-4-4M14 12H4" />
              </svg>
            </button>
          )}
          <Link
            to="/contact"
            aria-current={onContact ? 'page' : undefined}
            className="btn-primary magnetic ml-1.5 hidden !px-4 !py-2 text-[14px] md:inline-flex"
          >
            Contact
          </Link>
          <button
            ref={menuButton}
            type="button"
            className={`${iconBtn} -mr-2 md:hidden`}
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

      {/* Phones: a full-height sheet under the bar, with the page locked behind it. */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            ref={sheet}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="fixed inset-x-0 top-14 z-40 h-[calc(100dvh-3.5rem)] overflow-y-auto bg-paper px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-4 dark:bg-paper-dark md:hidden"
          >
            <nav aria-label="Main">
              <ul>
                {[...NAV, { label: 'Contact', to: '/contact', path: '/contact' }, ...(isAuthenticated ? [{ label: 'Admin', to: '/admin', path: '/admin' }] : [])].map((item, i) => (
                  <motion.li
                    key={item.label}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, ease: EASE, delay: 0.04 + i * 0.04 }}
                  >
                    <Link
                      to={item.to}
                      aria-current={isCurrent(item) ? 'page' : undefined}
                      className="flex items-center justify-between border-b border-hairline/70 py-4 text-[28px] font-semibold tracking-heading dark:border-hairline-dark"
                    >
                      {item.label}
                      <svg className="h-5 w-5 text-graphite dark:text-graphite-dark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><path d="M9 6l6 6-6 6" /></svg>
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 0.4 }} className="mt-8 space-y-6">
              <div>
                <p className="mb-2 text-[13px] font-medium muted">Download a CV</p>
                <div className="grid grid-cols-2 gap-2">
                  {CV_FILES.map((f) => (
                    <a key={f.href} href={f.href} download aria-label={f.aria} className="btn-quiet !px-3 text-[15px]">
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19h14" /></svg>
                      {f.label}
                    </a>
                  ))}
                </div>
              </div>
              <div className="border-y border-hairline/70 dark:border-hairline-dark">
                <MotionSwitch />
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-[15px] muted">
                <Link to="/games" className="hover:text-ink dark:hover:text-ink-dark">Play the game</Link>
                {content?.cv?.linkedIn && <a href={content.cv.linkedIn} target="_blank" rel="noopener noreferrer" className="hover:text-ink dark:hover:text-ink-dark">LinkedIn</a>}
                {content?.cv?.github && <a href={content.cv.github} target="_blank" rel="noopener noreferrer" className="hover:text-ink dark:hover:text-ink-dark">GitHub</a>}
                {isAuthenticated && <button type="button" onClick={onLogout} className="hover:text-ink dark:hover:text-ink-dark">Log out</button>}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

export default Header;
