// The admin home: projects, messages from the contact form, and a way into the CV editor.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

import LoadingSpinner from '../components/LoadingSpinner';
import { TrackTag } from '../components/ProjectCard';
import { TRACKS, trackOf } from '../utils/track';
import { PageHeader, Panel, EmptyState, Toast, smallQuiet, smallDanger } from '../components/admin/ui';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';
// The home page shows this many of the newest featured projects (getFeaturedProjects in the backend).
const HOME_FEATURED = 5;

const monthYear = (iso) => (iso ? new Date(iso).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : '');
const dateTime = (iso) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const Stat = ({ label, value, href }) => (
  <a href={href} className="block rounded-[20px] bg-white p-5 ring-1 ring-hairline transition-colors hover:bg-surface dark:bg-surface-dark dark:ring-hairline-dark dark:hover:bg-black">
    <p className="text-[13px] font-medium muted">{label}</p>
    <p className="mt-1 text-3xl font-semibold tracking-display tabular-nums">{value}</p>
  </a>
);

const AdminPage = () => {
  const [projects, setProjects] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [filter, setFilter] = useState('All');
  const [toast, setToast] = useState({ message: '', type: 'success' });
  const clearToast = useCallback(() => setToast({ message: '', type: 'success' }), []);
  const fail = (message) => setToast({ message, type: 'error' });

  useEffect(() => {
    (async () => {
      try {
        const [p, m] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/projects`),
          axios.get(`${API_BASE_URL}/api/contact`),
        ]);
        setProjects(p.data);
        setMessages([...m.data].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      } catch (err) {
        console.error('Admin load failed:', err.response || err);
        setLoadError('The admin data could not be loaded. Check that the server is running, then reload.');
      } finally { setLoading(false); }
    })();
  }, []);

  // Projects that are featured and new enough to show on the home page right now.
  const onHome = useMemo(() => new Set(
    projects.filter((p) => p.isFeatured)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, HOME_FEATURED)
      .map((p) => p._id),
  ), [projects]);

  const counts = useMemo(() => Object.fromEntries(TRACKS.map((t) => [t, projects.filter((p) => trackOf(p) === t).length])), [projects]);
  const shown = filter === 'All' ? projects : projects.filter((p) => trackOf(p) === filter);

  const toggleFeatured = async (p) => {
    try {
      await axios.put(`${API_BASE_URL}/api/projects/${p._id}/toggle-featured`);
      setProjects((list) => list.map((x) => (x._id === p._id ? { ...x, isFeatured: !x.isFeatured } : x)));
      setToast({ message: p.isFeatured ? `${p.title} is no longer featured` : `${p.title} is featured`, type: 'success' });
    } catch { fail('Could not change the featured setting.'); }
  };

  const deleteProject = async (p) => {
    if (!window.confirm(`Delete "${p.title}"? This removes it from the site and can't be undone.`)) return;
    try {
      await axios.delete(`${API_BASE_URL}/api/projects/${p._id}`);
      setProjects((list) => list.filter((x) => x._id !== p._id));
      setToast({ message: 'Project deleted', type: 'success' });
    } catch { fail('Could not delete the project.'); }
  };

  const deleteMessage = async (m) => {
    if (!window.confirm(`Delete the message from ${m.name}? This can't be undone.`)) return;
    try {
      await axios.delete(`${API_BASE_URL}/api/contact/${m._id}`);
      setMessages((list) => list.filter((x) => x._id !== m._id));
      setToast({ message: 'Message deleted', type: 'success' });
    } catch { fail('Could not delete the message.'); }
  };

  if (loading) return <div className="flex min-h-[50vh] items-center justify-center"><LoadingSpinner /></div>;

  return (
    <div className="pb-24">
      <PageHeader
        eyebrow="Admin"
        title="Your site"
        description="Add and edit projects, choose what the home page features, and read messages from the contact form."
        actions={(
          <>
            <Link to="/admin/project/new" className="btn-primary">New project</Link>
            <Link to="/admin/cv" className="btn-quiet">Edit CV</Link>
            <Link to="/" className="btn-quiet">View site</Link>
          </>
        )}
      />

      {loadError && <p role="alert" className="mb-8 rounded-2xl bg-red-50 px-5 py-4 text-[15px] text-red-800 dark:bg-red-950/40 dark:text-red-300">{loadError}</p>}

      <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Projects" value={projects.length} href="#projects" />
        <Stat label="Featured" value={projects.filter((p) => p.isFeatured).length} href="#projects" />
        <Stat label="Messages" value={messages.length} href="#inbox" />
        <Stat label="On home page" value={onHome.size} href="#projects" />
      </div>

      <div className="space-y-6">
        <Panel
          id="projects"
          title="Projects"
          description={`Newest first. The home page shows the ${HOME_FEATURED} newest featured projects; those are marked “On home page”.`}
        >
          <div role="group" aria-label="Filter by track" className="mb-5 flex flex-wrap gap-2">
            {['All', ...TRACKS].map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={filter === t}
                onClick={() => setFilter(t)}
                className={`btn !px-4 !py-1.5 text-[14px] ring-1 ring-inset ${filter === t ? 'bg-ink text-white ring-ink dark:bg-ink-dark dark:text-black dark:ring-ink-dark' : 'ring-hairline hover:bg-surface dark:ring-hairline-dark dark:hover:bg-black'}`}
              >
                {t} <span className="tabular-nums opacity-60">{t === 'All' ? projects.length : counts[t]}</span>
              </button>
            ))}
          </div>

          {shown.length === 0 ? (
            <EmptyState>No projects here yet. <Link to="/admin/project/new" className="link">Add one</Link>.</EmptyState>
          ) : (
            <ul className="divide-y rule border-y">
              {shown.map((p) => (
                <li key={p._id} className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center">
                  <img src={p.thumbnailUrl} alt="" className="aspect-[4/3] w-28 shrink-0 rounded-xl bg-surface object-cover ring-1 ring-hairline dark:bg-black dark:ring-hairline-dark" loading="lazy" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] muted">
                      <TrackTag project={p} />
                      <span className="mt-1.5">{monthYear(p.createdAt)}</span>
                      {onHome.has(p._id) && <span className="mt-1.5 rounded-full bg-surface px-2 py-0.5 font-medium text-ink dark:bg-black dark:text-ink-dark">On home page</span>}
                    </div>
                    <p className="mt-1 truncate text-[17px] font-semibold">{p.title}</p>
                    {p.shortDescription && <p className="mt-0.5 line-clamp-1 text-[14px] muted">{p.shortDescription}</p>}
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      aria-pressed={!!p.isFeatured}
                      onClick={() => toggleFeatured(p)}
                      className={p.isFeatured ? 'btn !px-3.5 !py-1.5 text-[14px] bg-ink text-white dark:bg-ink-dark dark:text-black' : smallQuiet}
                    >
                      {p.isFeatured ? '★ Featured' : '☆ Feature'}
                    </button>
                    <Link to={`/admin/project/edit/${p._id}`} className={smallQuiet}>Edit</Link>
                    <a href={`/project/${p._id}`} target="_blank" rel="noopener noreferrer" className={smallQuiet} aria-label={`View ${p.title} on the site`}>View</a>
                    <button type="button" onClick={() => deleteProject(p)} className={smallDanger}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel id="inbox" title="Inbox" description={messages.length ? `${messages.length} message${messages.length === 1 ? '' : 's'} from the contact form, newest first.` : undefined}>
          {messages.length === 0 ? (
            <EmptyState>No messages yet.</EmptyState>
          ) : (
            <ul className="space-y-3">
              {messages.map((m) => (
                <li key={m._id} className="rounded-2xl p-5 ring-1 ring-inset ring-hairline dark:ring-hairline-dark">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[17px] font-semibold">{m.name}</p>
                      <p className="flex flex-wrap gap-x-3 text-[14px] muted">
                        <a href={`mailto:${m.email}`} className="link">{m.email}</a>
                        <time dateTime={m.createdAt}>{dateTime(m.createdAt)}</time>
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <a href={`mailto:${m.email}?subject=${encodeURIComponent('Re: your message')}`} className={smallQuiet}>Reply</a>
                      <button type="button" onClick={() => deleteMessage(m)} className={smallDanger}>Delete</button>
                    </div>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed">{m.message}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Toast message={toast.message} type={toast.type} onClear={clearToast} />
    </div>
  );
};

export default AdminPage;
