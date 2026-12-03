import React, { useMemo, useState } from 'react';
import LoadingSpinner from '../components/LoadingSpinner';
import { useContent } from '../context/ContentContext';
import SEO from '../components/SEO';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import ProjectCard from '../components/ProjectCard';
import { SplitWords } from '../components/motion';
import { EASE } from '../components/motionTokens';
import { trackOf } from '../utils/track';

const FILTERS = [
  { key: 'All', label: 'All' },
  { key: 'App', label: 'Apps' },
  { key: 'Research', label: 'Research' },
  { key: 'Web', label: 'Web' },
  { key: 'Software', label: 'Software' },
];

const ProjectsPage = () => {
  const { content } = useContent();
  const [filter, setFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('newest');

  const featuredIds = useMemo(
    () => new Set((content?.featuredProjects || []).map((p) => p._id)),
    [content?.featuredProjects]
  );

  const projects = useMemo(() => {
    const list = (content?.projects || []).filter((p) => filter === 'All' || trackOf(p) === filter);
    return list.sort((a, b) => {
      const diff = new Date(b.createdAt) - new Date(a.createdAt);
      return sortOrder === 'newest' ? diff : -diff;
    });
  }, [content?.projects, filter, sortOrder]);

  const counts = useMemo(() => {
    const c = { All: content?.projects?.length || 0 };
    (content?.projects || []).forEach((p) => { c[trackOf(p)] = (c[trackOf(p)] || 0) + 1; });
    return c;
  }, [content?.projects]);

  if (!content) {
    return <div className="flex min-h-[70vh] items-center justify-center"><LoadingSpinner /></div>;
  }

  return (
    <div className="mx-auto max-w-page px-5 pb-24 pt-14 sm:px-8 md:pt-20">
      <SEO
        title={`Projects | ${content.cv?.fullName || 'Portfolio'}`}
        description={`iOS apps, machine learning research and other projects by ${content.cv?.fullName || ''}.`}
        name={content.cv?.fullName}
        type="website"
        url="https://stanleypt.vercel.app/projects"
        imageUrl={content.cv?.profilePictureUrl}
      />

      <h1 className="text-5xl font-semibold tracking-display md:text-7xl"><SplitWords text="Projects" /></h1>
      <p className="mt-4 max-w-prose text-[19px] leading-relaxed muted">
        Apps, research, websites and software, newest first. Choose a type to narrow the list.
      </p>

      <div className="mt-10 flex flex-col gap-4 border-b rule pb-6 sm:flex-row sm:items-center sm:justify-between">
        <LayoutGroup id="projects-filter">
        <div className="-mx-5 w-[calc(100%+2.5rem)] overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:w-auto sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
        <div role="group" aria-label="Filter projects by type" className="inline-flex w-max rounded-full bg-surface p-1 dark:bg-surface-dark">
          {FILTERS.filter((f) => f.key === 'All' || counts[f.key]).map((f) => (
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
                <motion.span layoutId="projects-pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} className="absolute inset-0 rounded-full bg-paper shadow-sm dark:bg-black" />
              )}
              <span className="relative">{f.label} <span className="tabular-nums opacity-60">{counts[f.key] || 0}</span></span>
            </button>
          ))}
        </div>
        </div>
        </LayoutGroup>
        <label className="inline-flex items-center gap-2 text-[14px] muted">
          Sort
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="rounded-full border-0 bg-surface py-1.5 pl-3 pr-8 text-[14px] text-ink ring-0 dark:bg-surface-dark dark:text-ink-dark"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </label>
      </div>

      <p className="sr-only" aria-live="polite">{projects.length} projects shown</p>
      {projects.length ? (
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${filter}-${sortOrder}`}
            className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3"
            initial="hidden"
            animate="show"
            exit={{ opacity: 0, y: -8, transition: { duration: 0.18, ease: 'easeIn' } }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
          >
            {projects.map((p) => (
              <motion.div
                key={p._id}
                variants={{ hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } } }}
              >
                <ProjectCard project={p} isFeatured={featuredIds.has(p._id)} />
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      ) : (
        <p className="mt-12 muted">No projects in this group yet. Choose another filter.</p>
      )}
    </div>
  );
};

export default ProjectsPage;
