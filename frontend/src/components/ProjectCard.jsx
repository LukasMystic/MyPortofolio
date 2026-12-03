import React from 'react';
import { Link } from 'react-router-dom';

import { trackOf } from '../utils/track';
import { TiltCard } from './motion';

const TRACK_STYLE = {
  App: { label: 'App', dot: 'bg-app dark:bg-app-dark', text: 'text-app dark:text-app-dark' },
  Research: { label: 'Research', dot: 'bg-research dark:bg-research-dark', text: 'text-research dark:text-research-dark' },
  Web: { label: 'Web', dot: 'bg-web dark:bg-web-dark', text: 'text-web dark:text-web-dark' },
  Software: { label: 'Software', dot: 'bg-software dark:bg-software-dark', text: 'text-software dark:text-software-dark' },
};

export const TrackTag = ({ project }) => {
  const t = TRACK_STYLE[trackOf(project)] || TRACK_STYLE.Web;
  return (
    <span className={`mt-1.5 inline-flex shrink-0 items-center gap-1.5 text-[13px] font-medium ${t.text}`}>
      <span className={`track-dot ${t.dot}`} aria-hidden />
      {t.label}
    </span>
  );
};

const stripHtml = (html = '') => html.replace(/<[^>]*>?/gm, '').replace(/&nbsp;/g, ' ').trim();

const ProjectCard = ({ project, isFeatured }) => (
  <Link to={`/project/${project._id}`} className="group block">
    <TiltCard max={6}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-surface shadow-[0_16px_40px_-24px_rgba(0,0,0,0.35)] dark:bg-surface-dark">
        <img
          src={project.thumbnailUrl}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.07] motion-reduce:transition-none"
        />
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(400px_circle_at_var(--mx,50%)_var(--my,50%),rgba(255,255,255,0.22),transparent_45%)]" />
        {project.stack?.length > 0 && (
          <div className="absolute inset-x-0 bottom-0 flex translate-y-full flex-wrap gap-1.5 bg-gradient-to-t from-black/75 via-black/40 to-transparent p-3 pt-8 transition-transform duration-500 ease-out group-hover:translate-y-0">
            {project.stack.slice(0, 5).map((s) => (
              <span key={s} className="rounded-full bg-white/15 px-2 py-0.5 text-[12px] font-medium text-white backdrop-blur">{s}</span>
            ))}
          </div>
        )}
      </div>
    </TiltCard>
    <div className="mt-3.5 flex items-start justify-between gap-4">
      <h3 className="text-[17px] font-semibold tracking-heading transition-colors group-hover:text-research dark:group-hover:text-research-dark">
        {project.title}
      </h3>
      <TrackTag project={project} />
    </div>
    <p className="mt-1 text-[15px] leading-relaxed muted line-clamp-2">{stripHtml(project.shortDescription)}</p>
    {isFeatured && <p className="mt-2 text-[13px] muted">Featured</p>}
  </Link>
);

export default ProjectCard;
