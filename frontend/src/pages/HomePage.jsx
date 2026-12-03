import React, { forwardRef, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AnimatePresence, LayoutGroup, motion, useMotionValue, useScroll, useSpring, useTransform,
} from 'framer-motion';
import LoadingSpinner from '../components/LoadingSpinner';
import { useContent } from '../context/ContentContext';
import SEO from '../components/SEO';
import { TrackTag } from '../components/ProjectCard';
import { trackOf } from '../utils/track';
import { CountUp, Reveal, SplitWords, Stagger, StaggerItem, TiltCard } from '../components/motion';
import { EASE } from '../components/motionTokens';

const CV_FILES = [
  { label: 'iOS developer CV', href: '/cv/Stanley_Pratama_Teguh_iOS_CV.pdf', aria: 'Download iOS developer CV (PDF)' },
  { label: 'AI and data CV', href: '/cv/Stanley_Pratama_Teguh_AI_Data_CV.pdf', aria: 'Download AI and data CV (PDF)' },
];

const stripHtml = (html = '') => html.replace(/<[^>]*>?/gm, '').replace(/&nbsp;/g, ' ').trim();

// Scroll to /#section links coming from the header.
const useScrollToHash = (ready) => {
  const { hash } = useLocation();
  useEffect(() => {
    if (!ready || !hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el) el.scrollIntoView({ block: 'start' });
  }, [hash, ready]);
};

const Section = ({ id, title, intro, children, className = '' }) => (
  <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-20 py-20 md:py-28 ${className}`}>
    <div className="mx-auto max-w-page px-5 sm:px-8">
      <div className="mb-10 max-w-prose md:mb-14">
        <h2 id={`${id}-title`} className="section-title"><SplitWords text={title} inView /></h2>
        {intro && <Reveal delay={0.2}><p className="mt-3 text-[17px] leading-relaxed muted">{intro}</p></Reveal>}
      </div>
      {children}
    </div>
  </section>
);

/* ---------- Hero: headline + a moving wall of project covers ---------- */
const CoverRow = ({ items, reverse }) => (
  <div className="group flex w-max gap-4 md:gap-5">
    <div className={`flex shrink-0 gap-4 md:gap-5 marquee ${reverse ? 'marquee-reverse' : ''}`}>
      {[...items, ...items].map((p, i) => (
        <Link
          key={`${p._id}-${i}`}
          to={`/project/${p._id}`}
          tabIndex={i < items.length ? 0 : -1}
          aria-hidden={i >= items.length}
          className="relative block h-36 w-56 shrink-0 overflow-hidden rounded-2xl bg-surface shadow-[0_10px_30px_-12px_rgba(0,0,0,0.25)] ring-1 ring-black/5 transition-transform duration-500 hover:-translate-y-1.5 hover:scale-[1.03] dark:bg-surface-dark dark:ring-white/10 md:h-48 md:w-72"
        >
          <img src={p.thumbnailUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 pb-2 pt-8 text-[13px] font-medium text-white">
            {p.title}
          </span>
        </Link>
      ))}
    </div>
  </div>
);

const Hero = ({ cv, projects }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const textY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const wallY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const covers = projects.filter((p) => p.thumbnailUrl);
  const half = Math.ceil(covers.length / 2);
  const rowA = covers.slice(0, half);
  const rowB = covers.slice(half).length ? covers.slice(half) : covers;

  return (
    <section ref={ref} className="relative overflow-hidden pb-10">
      {/* soft colour fields that drift behind the headline */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="blob absolute -left-24 top-10 h-72 w-72 rounded-full bg-app/20 blur-3xl dark:bg-app-dark/20" />
        <div className="blob blob-2 absolute right-0 top-40 h-80 w-80 rounded-full bg-research/20 blur-3xl dark:bg-research-dark/25" />
        <div className="blob blob-3 absolute left-1/3 top-[22rem] h-64 w-64 rounded-full bg-web/15 blur-3xl dark:bg-web-dark/15" />
      </div>

      <motion.div style={{ y: textY, opacity: textOpacity }} className="mx-auto max-w-page px-5 pt-10 sm:px-8 md:pt-16">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="mb-7 flex items-center gap-3"
        >
          <motion.img
            src={cv.profilePictureUrl}
            alt=""
            className="h-14 w-14 rounded-full object-cover ring-2 ring-white shadow-lg dark:ring-black"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <div className="leading-tight">
            <p className="text-[15px] font-semibold">{cv.fullName}</p>
            <p className="text-[14px] muted">{cv.headline || 'iOS developer and AI researcher'}</p>
          </div>
        </motion.div>

        <h1 className="max-w-[24ch] text-[42px] font-semibold leading-[1.04] tracking-display sm:text-6xl md:text-[68px] lg:text-[76px]">
          <SplitWords text="I build apps for iPhone and iPad" delay={0.15}>
            <span className="text-app dark:text-app-dark">.</span>
          </SplitWords>
          <SplitWords text="I research machine learning" delay={0.55} className="text-graphite dark:text-graphite-dark">
            <span className="text-research dark:text-research-dark">.</span>
          </SplitWords>
        </h1>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 1.0 }}
          className="mt-9 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:gap-3"
        >
          <Link to="/#work" className="btn-primary magnetic col-span-2 !py-3 sm:!py-2.5">See my work</Link>
          {CV_FILES.map((f) => (
            <a key={f.href} href={f.href} download aria-label={f.aria} className="btn-quiet magnetic whitespace-nowrap bg-paper/60 !px-3 backdrop-blur dark:bg-black/40 sm:!px-5">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19h14" />
              </svg>
              {f.label}
            </a>
          ))}
        </motion.div>
      </motion.div>

      {covers.length > 0 && (
        <motion.div
          style={{ y: wallY }}
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.1, ease: EASE, delay: 0.9 }}
          className="relative mt-14 md:mt-16"
          aria-label="All projects"
        >
          <div className="-mx-10 -rotate-[4deg] space-y-4 md:space-y-5">
            <CoverRow items={rowA} />
            <CoverRow items={rowB} reverse />
          </div>
          <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-paper to-transparent dark:from-paper-dark" />
          <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-paper to-transparent dark:from-paper-dark" />
        </motion.div>
      )}
    </section>
  );
};

/* ---------- Stats: the facts as big numbers ---------- */
const Stats = ({ cv, projects }) => {
  const apps = projects.filter((p) => trackOf(p) === 'App').length;
  // Every paper, the Best Paper one included, is in cv.publications, so count those alone.
  const papers = cv.publications?.length || 0;
  const items = [
    apps > 0 && { node: <CountUp to={apps} />, label: 'apps and games shipped', color: 'text-app dark:text-app-dark' },
    papers > 0 && { node: <CountUp to={papers} />, label: 'conference papers', color: 'text-research dark:text-research-dark' },
    (cv.awards || []).some((a) => /best paper/i.test(a.result || '')) && { node: 'Best', label: 'Paper Award, ICPAPS 2026', color: 'text-research dark:text-research-dark' },
    (cv.awards || []).some((a) => /3rd/i.test(a.result || '')) && { node: '3rd', label: 'RASIO 10.0, Southeast Asia', color: 'text-web dark:text-web-dark' },
    { node: <CountUp to={3.99} decimals={2} />, label: 'GPA, Computer Science at BINUS', color: '' },
  ].filter(Boolean);
  return (
    <section aria-label="Highlights" className="border-y rule bg-surface/50 dark:bg-surface-dark/40">
      <Stagger className="mx-auto grid max-w-page grid-cols-2 gap-x-6 gap-y-10 px-5 py-14 sm:px-8 md:grid-cols-5">
        {items.map((it) => (
          <StaggerItem key={it.label}>
            <p className={`text-5xl font-semibold tracking-display md:text-6xl ${it.color}`}>{it.node}</p>
            <p className="mt-2 text-[14px] leading-snug muted">{it.label}</p>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
};

/* ---------- Selected work ---------- */
const FILTERS = [
  { key: 'All', label: 'Featured' },
  { key: 'App', label: 'Apps' },
  { key: 'Research', label: 'Research' },
  { key: 'Web', label: 'Web' },
  { key: 'Software', label: 'Software' },
];

// Each tile rises in as part of its grid's stagger (see Work).
const tileVariants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

const WorkTile = forwardRef(({ project, large }, ref) => {
  const [hover, setHover] = useState(false);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 400, damping: 35 });
  const py = useSpring(my, { stiffness: 400, damping: 35 });
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  };
  return (
    <motion.div ref={ref} variants={tileVariants} className={large ? 'md:col-span-2' : ''}>
      <Link to={`/project/${project._id}`} className="group block" aria-label={project.title}>
        <TiltCard className="relative">
          <div
            onPointerMove={onMove}
            onPointerEnter={() => setHover(true)}
            onPointerLeave={() => setHover(false)}
            className={`relative overflow-hidden rounded-[24px] bg-surface shadow-[0_20px_50px_-25px_rgba(0,0,0,0.35)] dark:bg-surface-dark ${large ? 'aspect-[16/8]' : 'aspect-[4/3]'}`}
          >
            <img
              src={project.thumbnailUrl}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.07]"
            />
            {/* glare that follows the pointer */}
            <div aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(500px_circle_at_var(--mx,50%)_var(--my,50%),rgba(255,255,255,0.22),transparent_45%)]" />
            {/* stack slides up on hover */}
            {project.stack?.length > 0 && (
              <div className="absolute inset-x-0 bottom-0 flex translate-y-full flex-wrap gap-1.5 bg-gradient-to-t from-black/75 via-black/40 to-transparent p-4 pt-10 transition-transform duration-500 ease-out group-hover:translate-y-0">
                {project.stack.slice(0, 6).map((s) => (
                  <span key={s} className="rounded-full bg-white/15 px-2.5 py-1 text-[12px] font-medium text-white backdrop-blur">{s}</span>
                ))}
              </div>
            )}
            {/* "View" bubble that follows the pointer */}
            <motion.span
              aria-hidden
              style={{ left: px, top: py }}
              animate={{ scale: hover ? 1 : 0, opacity: hover ? 1 : 0 }}
              transition={{ duration: 0.25, ease: EASE }}
              className="pointer-events-none absolute z-10 -ml-11 -mt-11 flex h-[88px] w-[88px] items-center justify-center rounded-full bg-white/90 text-[14px] font-semibold text-ink shadow-xl backdrop-blur"
            >
              View
            </motion.span>
          </div>
        </TiltCard>
        <div className="mt-4 flex items-start justify-between gap-6">
          <div className="min-w-0">
            <h3 className={`${large ? 'text-2xl' : 'text-xl'} font-semibold tracking-heading`}>{project.title}</h3>
            <p className="mt-1 max-w-prose text-[15px] leading-relaxed muted line-clamp-1">{stripHtml(project.shortDescription)}</p>
          </div>
          <TrackTag project={project} />
        </div>
      </Link>
    </motion.div>
  );
});
WorkTile.displayName = 'WorkTile';

const Work = ({ featured, all }) => {
  const [filter, setFilter] = useState('All');
  const shown = filter === 'All' ? featured : all.filter((p) => trackOf(p) === filter);
  const available = FILTERS.filter((f) => f.key === 'All' || all.some((p) => trackOf(p) === f.key));
  return (
    <Section id="work" title="Selected work" intro="Featured projects first. Choose a type to see every project of that kind.">
      <LayoutGroup>
        {/* On phones the row scrolls sideways inside the page instead of widening it. */}
        <div className="-mx-5 mb-10 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
          <div role="group" aria-label="Filter work by type" className="inline-flex w-max rounded-full bg-surface p-1 dark:bg-surface-dark">
          {available.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={filter === f.key}
              onClick={() => setFilter(f.key)}
              className={`relative whitespace-nowrap rounded-full px-4 py-2 text-[14px] transition-colors sm:py-1.5 ${
                filter === f.key ? 'font-medium text-ink dark:text-ink-dark' : 'text-graphite hover:text-ink dark:text-graphite-dark dark:hover:text-ink-dark'
              }`}
            >
              {filter === f.key && (
                <motion.span layoutId="work-pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} className="absolute inset-0 rounded-full bg-paper shadow-sm dark:bg-black" />
              )}
              <span className="relative">{f.label}</span>
              {f.key !== 'All' && (
                <span className="relative ml-1 tabular-nums opacity-50">{all.filter((p) => trackOf(p) === f.key).length}</span>
              )}
            </button>
          ))}
          </div>
        </div>
        <p className="sr-only" aria-live="polite">{shown.length} projects shown</p>
        {/* Switching filters fades the old set out, then staggers the new set in.
            No layout morphing between card sizes, so nothing stretches or overlaps. */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={filter}
            className="grid gap-x-8 gap-y-14 md:grid-cols-2"
            initial="hidden"
            animate="show"
            exit={{ opacity: 0, y: -8, transition: { duration: 0.18, ease: 'easeIn' } }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
          >
            {shown.map((p, i) => <WorkTile key={p._id} project={p} large={filter === 'All' && i === 0} />)}
          </motion.div>
        </AnimatePresence>
      </LayoutGroup>
      <Reveal className="mt-14">
        <Link to="/projects" className="btn-quiet magnetic">All projects</Link>
      </Reveal>
    </Section>
  );
};

/* ---------- Research & competitions ---------- */
const Research = ({ publications = [], awards = [] }) => (
  <Section id="research" title="Research and awards">
    <Stagger className="mb-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {awards.map((a, i) => (
        <StaggerItem key={a._id || i}>
          <TiltCard max={5} className="h-full">
            <div className="relative h-full overflow-hidden rounded-[22px] bg-surface p-6 dark:bg-surface-dark">
              <div aria-hidden className={`absolute -right-10 -top-10 h-32 w-32 rounded-full blur-2xl ${
                /best|1st|2nd|3rd/i.test(a.result || '') ? 'bg-app/25 dark:bg-app-dark/25' : 'bg-research/20 dark:bg-research-dark/20'
              }`} />
              {a.image && <img src={a.image} alt="" className="relative mb-4 h-24 w-24 rounded-2xl object-cover" />}
              <p className="relative text-2xl font-semibold tracking-heading">{a.result}</p>
              <p className="relative mt-2 text-[15px] font-medium">{a.title}</p>
              {a.year && <p className="relative mt-1 text-[13px] muted">{a.year}</p>}
              {a.description && <p className="relative mt-1 text-[13px] leading-relaxed muted">{a.description}</p>}
            </div>
          </TiltCard>
        </StaggerItem>
      ))}
    </Stagger>
    <Reveal><h3 className="mb-2 text-[15px] font-semibold muted">Papers</h3></Reveal>
    <Stagger as="ol" className="divide-y rule border-y" gap={0.1}>
      {publications.map((p, i) => (
        <StaggerItem as="li" key={p._id || i} className="group grid grid-cols-[4.5rem_1fr] gap-4 py-6 transition-colors hover:bg-surface/60 dark:hover:bg-surface-dark/40">
          <span className="pt-0.5 text-[15px] tabular-nums muted">{p.year}</span>
          <div>
            <p className="text-[18px] font-medium leading-snug transition-transform duration-300 group-hover:translate-x-1">
              {p.url ? <a href={p.url} target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-4">{p.title}</a> : p.title}
            </p>
            <p className="mt-1 text-[14px] leading-relaxed muted">
              {[p.authors, p.venue].filter(Boolean).map((t) => t.replace(/\.$/, '')).join('. ')}
            </p>
            {p.status && (
              <p className="mt-2 inline-flex items-center gap-2 text-[13px] text-research dark:text-research-dark">
                <span className="track-dot bg-research dark:bg-research-dark" />{p.status}
              </p>
            )}
          </div>
        </StaggerItem>
      ))}
    </Stagger>
  </Section>
);

/* ---------- Experience: a timeline that draws itself ---------- */
const parseEnd = (range = '') => {
  if (/now|present/i.test(range)) return Number.MAX_SAFE_INTEGER;
  const parts = range.split(/\s+to\s+|\s+-\s+/).map((s) => s.trim());
  const end = parts[parts.length - 1] || '';
  const d = Date.parse(end) || Date.parse(`1 ${end}`) || Number(end.match(/\d{4}/)?.[0]) * 1e10;
  return isNaN(d) ? 0 : d;
};

const ExperienceRow = ({ exp }) => {
  const [open, setOpen] = useState(false);
  const detailsId = `exp-${(exp._id || exp.title).toString().replace(/[^a-z0-9]/gi, '')}`;
  return (
    <StaggerItem as="li" className="relative pl-10">
      <motion.span
        aria-hidden
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ type: 'spring', stiffness: 380, damping: 18, delay: 0.15 }}
        className={`absolute left-[7px] top-2 h-[11px] w-[11px] rounded-full ring-4 ring-paper dark:ring-paper-dark ${
          exp.type === 'Work' ? 'bg-app dark:bg-app-dark' : exp.type === 'Organization' ? 'bg-research dark:bg-research-dark' : 'bg-web dark:bg-web-dark'
        }`}
      />
      <p className="text-[14px] tabular-nums muted">{exp.dateRange}</p>
      <h3 className="mt-1 text-xl font-semibold tracking-heading">{exp.title}</h3>
      <p className="mt-0.5 text-[15px] muted">{exp.organization}</p>
      {exp.responsibilities?.length > 0 && (
        <>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls={detailsId}
            className="mt-3 inline-flex items-center gap-1.5 text-[14px] text-research dark:text-research-dark"
          >
            {open ? 'Hide details' : 'Show details'}
            <motion.svg animate={{ rotate: open ? 180 : 0 }} className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M6 9l6 6 6-6" /></motion.svg>
          </button>
          <AnimatePresence initial={false}>
            {open && (
              <motion.ul
                id={detailsId}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.45, ease: EASE }}
                className="max-w-[44rem] space-y-2 overflow-hidden text-[15px] leading-relaxed text-ink/85 dark:text-ink-dark/85"
              >
                <li className="h-1" aria-hidden />
                {exp.responsibilities.map((r, i) => (
                  <li key={i} className="relative pl-4 before:absolute before:left-0 before:top-[0.7em] before:h-1 before:w-1 before:rounded-full before:bg-graphite/60">
                    <span dangerouslySetInnerHTML={{ __html: r }} />
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </>
      )}
    </StaggerItem>
  );
};

const Experience = ({ experiences = [], education = [] }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 60%'] });
  const line = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const sorted = useMemo(
    () => experiences.slice().sort((a, b) => parseEnd(b.dateRange) - parseEnd(a.dateRange)),
    [experiences]
  );
  return (
    <Section id="experience" title="Experience">
      <div className="grid gap-16 lg:grid-cols-[1.5fr_1fr]">
        <div ref={ref} className="relative">
          <div aria-hidden className="absolute bottom-2 left-3 top-2 w-px bg-hairline dark:bg-hairline-dark" />
          <motion.div aria-hidden style={{ scaleY: line }} className="absolute bottom-2 left-3 top-2 w-px origin-top bg-gradient-to-b from-app via-research to-web" />
          <Stagger as="ol" className="space-y-10" gap={0.08}>
            {sorted.map((e) => <ExperienceRow key={e._id || e.title} exp={e} />)}
          </Stagger>
        </div>
        {education.length > 0 && (
          <div>
            <Reveal><h3 className="mb-4 text-[15px] font-semibold muted">Education</h3></Reveal>
            <Stagger className="space-y-4">
              {education.map((ed, i) => (
                <StaggerItem key={ed._id || i}>
                  <TiltCard max={4}>
                    <div className="rounded-[20px] bg-surface p-5 dark:bg-surface-dark">
                      <p className="text-[13px] tabular-nums muted">{ed.dateRange}</p>
                      <p className="mt-1 text-lg font-semibold tracking-heading">{ed.institution}</p>
                      <p className="mt-0.5 text-[14px] muted">{ed.degree}</p>
                    </div>
                  </TiltCard>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        )}
      </div>
    </Section>
  );
};

/* ---------- Skills & certifications ---------- */
const Toolbox = ({ skills = [], certifications = [] }) => (
  <Section id="skills" title="Skills and certifications">
    <div className="space-y-8">
      {skills.map((cat) => (
        <div key={cat._id || cat.category} className="grid gap-3 md:grid-cols-[14rem_1fr] md:gap-8">
          <Reveal><h3 className="text-[15px] font-semibold">{cat.category}</h3></Reveal>
          <Stagger className="flex flex-wrap gap-2" gap={0.03}>
            {cat.items.map((s) => (
              <StaggerItem key={s}>
                <motion.span
                  whileHover={{ y: -3, scale: 1.05 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                  className="inline-block cursor-default rounded-full bg-surface px-3.5 py-1.5 text-[14px] dark:bg-surface-dark"
                >
                  {s}
                </motion.span>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      ))}
    </div>
    {certifications.length > 0 && (
      <Stagger className="mt-16 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {certifications.map((c) => {
          const inner = (
            <>
              <span className="text-[15px] font-medium">{c.name}</span>
              <span className="mt-1 flex items-center justify-between text-[13px] muted">
                {c.issuer}
                {c.url && (
                  <svg className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M7 17L17 7M9 7h8v8" /></svg>
                )}
              </span>
            </>
          );
          return (
            <StaggerItem key={c._id || c.name}>
              {c.url ? (
                <a href={c.url} target="_blank" rel="noopener noreferrer" className="group flex h-full flex-col justify-between rounded-[18px] border rule p-4 transition-colors hover:bg-surface dark:hover:bg-surface-dark">{inner}</a>
              ) : (
                <div className="flex h-full flex-col justify-between rounded-[18px] border rule p-4">{inner}</div>
              )}
            </StaggerItem>
          );
        })}
      </Stagger>
    )}
  </Section>
);

/* ---------- About & contact ---------- */
const About = ({ cv }) => (
  <Section id="about" title="About me">
    <div className="grid items-center gap-12 md:grid-cols-[18rem_1fr]">
      <Reveal>
        <TiltCard max={8}>
          <div className="relative overflow-hidden rounded-[28px] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.45)]">
            <img src={cv.profilePictureUrl} alt={cv.fullName} className="aspect-[4/5] w-full object-cover" />
            <div aria-hidden className="pointer-events-none absolute inset-0 [background:radial-gradient(400px_circle_at_var(--mx,50%)_var(--my,50%),rgba(255,255,255,0.18),transparent_45%)]" />
          </div>
        </TiltCard>
      </Reveal>
      <div>
        <Reveal
          className="space-y-5 text-[19px] leading-[1.6] text-ink/90 dark:text-ink-dark/90 [&_p]:mb-5"
          dangerouslySetInnerHTML={{ __html: cv.aboutMe }}
        />
        <Reveal delay={0.15} className="mt-8 flex flex-wrap items-center gap-3">
          <a href={`mailto:${cv.email}`} className="btn-primary magnetic">Email me</a>
          <Link to="/contact" className="btn-quiet magnetic">Send a message</Link>
          {cv.linkedIn && <a className="btn-quiet magnetic" href={cv.linkedIn.startsWith('http') ? cv.linkedIn : `https://${cv.linkedIn}`} target="_blank" rel="noopener noreferrer">LinkedIn</a>}
          {cv.github && <a className="btn-quiet magnetic" href={cv.github} target="_blank" rel="noopener noreferrer">GitHub</a>}
        </Reveal>
      </div>
    </div>
  </Section>
);

const HomePage = () => {
  const { content } = useContent();
  const ready = !!content;
  useScrollToHash(ready);

  if (!ready) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  const { cv, featuredProjects = [], projects = [] } = content;
  const featured = featuredProjects.length ? featuredProjects : projects.slice(0, 6);
  const siteUrl = 'https://stanleypt.vercel.app';
  const description = stripHtml(cv.heroIntro || cv.aboutMe).slice(0, 160);

  return (
    <div>
      <SEO
        title={`${cv.fullName} | iOS developer and AI researcher`}
        description={description}
        name={cv.fullName}
        type="website"
        imageUrl={cv.profilePictureUrl}
        url={siteUrl}
        keywords={(cv.skills || []).flatMap((c) => c.items).join(', ')}
        author={cv.fullName}
        personSchema={{
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: cv.fullName,
          url: siteUrl,
          image: cv.profilePictureUrl,
          sameAs: [cv.linkedIn, cv.github].filter(Boolean),
          jobTitle: 'Junior iOS Developer',
        }}
      />
      <Hero cv={cv} projects={projects} />
      <Stats cv={cv} projects={projects} />
      {projects.length > 0 && <Work featured={featured} all={projects} />}
      {(cv.publications?.length > 0 || cv.awards?.length > 0) && (
        <Research publications={cv.publications} awards={cv.awards} />
      )}
      <Experience experiences={cv.experiences} education={cv.education} />
      <Toolbox skills={cv.skills} certifications={cv.certifications} />
      <About cv={cv} />
    </div>
  );
};

export default HomePage;
