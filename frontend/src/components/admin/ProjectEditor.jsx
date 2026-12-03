// The project form used to add a project and to edit one. It covers every field the site shows:
// the card (title, track, summary, cover), the quick facts, the media and the write-up.
import React, { useMemo, useState } from 'react';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';

import { TRACKS } from '../../utils/track';
import { uploadImage, measureImage } from '../../utils/media';
import { EditorUploadPlugin } from './editorUpload';
import { Field, Input, TextArea, Panel, smallQuiet, smallDanger, inputClass } from './ui';

const TRACK_HELP = {
  App: 'iOS, mobile and game work',
  Research: 'Research, papers and competitions',
  Web: 'Website development',
  Software: 'Desktop and command-line programs',
};
const TRACK_COLOUR = {
  App: 'bg-app dark:bg-app-dark',
  Research: 'bg-research dark:bg-research-dark',
  Web: 'bg-web dark:bg-web-dark',
  Software: 'bg-software dark:bg-software-dark',
};

const dayOf = (iso) => (iso ? new Date(iso).toISOString().slice(0, 10) : '');

// `p` is null for a new project.
const fromProject = (project) => {
  const p = project || {};
  return {
  title: p.title || '',
  track: TRACKS.includes(p.track) ? p.track : (p.track ? 'Web' : 'App'),
  date: dayOf(p.createdAt) || new Date().toISOString().slice(0, 10),
  isFeatured: !!p.isFeatured,
  shortDescription: p.shortDescription || '',
  role: p.role || '',
  team: p.team || '',
  stack: (p.stack || []).join(', '),
  links: (p.links || []).map((l) => ({ label: l.label || '', url: l.url || '' })),
  thumbnailUrl: p.thumbnailUrl || '',
  videoUrl: p.video?.url || '',
  videoPoster: p.video?.poster || '',
  gallery: (p.gallery || []).map((m) => ({ url: m.url, caption: m.caption || '', w: m.w, h: m.h })),
  description: p.description || '',
  };
};

const SUMMARY_IDEAL = 200;

// Upload button that looks like the other quiet buttons.
const UploadButton = ({ label, onFiles, multiple, busy }) => (
  <label className={`${smallQuiet} cursor-pointer ${busy ? 'pointer-events-none opacity-60' : ''}`}>
    {busy ? 'Uploading…' : label}
    <input
      type="file"
      accept="image/*"
      multiple={multiple}
      className="sr-only"
      onChange={(e) => { const files = [...e.target.files]; e.target.value = ''; if (files.length) onFiles(files); }}
    />
  </label>
);

const ProjectEditor = ({ project, onSubmit, saving, submitLabel = 'Save project' }) => {
  const initial = useMemo(() => fromProject(project), [project]);
  const [f, setF] = useState(initial);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e?.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e }));

  const upload = async (key, files, apply) => {
    setBusy(key); setError('');
    try {
      for (const file of files) apply(await uploadImage(file));
    } catch (err) {
      console.error('Upload failed:', err);
      setError('That image did not upload. Check your connection and try again.');
    } finally { setBusy(''); }
  };

  // Gallery helpers
  const addGallery = async (url) => {
    const size = await measureImage(url);
    setF((s) => ({ ...s, gallery: [...s.gallery, { url, caption: '', ...(size || {}) }] }));
  };
  const setGallery = (i, patch) => setF((s) => ({ ...s, gallery: s.gallery.map((m, j) => (j === i ? { ...m, ...patch } : m)) }));
  const moveGallery = (i, d) => setF((s) => {
    const g = [...s.gallery]; const j = i + d;
    if (j < 0 || j >= g.length) return s;
    [g[i], g[j]] = [g[j], g[i]];
    return { ...s, gallery: g };
  });
  const removeGallery = (i) => setF((s) => ({ ...s, gallery: s.gallery.filter((_, j) => j !== i) }));
  const remeasure = async (i, url) => {
    const size = await measureImage(url);
    if (size) setGallery(i, size);
  };

  const setLink = (i, patch) => setF((s) => ({ ...s, links: s.links.map((l, j) => (j === i ? { ...l, ...patch } : l)) }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!f.title.trim()) return setError('Give the project a title.');
    if (!f.thumbnailUrl.trim()) return setError('Add a cover image.');
    if (!f.description.trim()) return setError('Write a few lines about the project.');
    setError('');
    const payload = {
      title: f.title.trim(),
      track: f.track,
      isFeatured: f.isFeatured,
      shortDescription: f.shortDescription.trim(),
      role: f.role.trim(),
      team: f.team.trim(),
      stack: f.stack.split(',').map((s) => s.trim()).filter(Boolean),
      links: f.links.filter((l) => l.url.trim()),
      thumbnailUrl: f.thumbnailUrl.trim(),
      video: f.videoUrl.trim() ? { url: f.videoUrl.trim(), poster: f.videoPoster.trim() } : null,
      gallery: f.gallery.filter((m) => m.url.trim()),
      description: f.description,
      // Only send the date when it changed, so editing doesn't move a project in the order.
      ...((!project || f.date !== initial.date) && { date: f.date }),
    };
    return onSubmit(payload);
  };

  const summaryLeft = SUMMARY_IDEAL - f.shortDescription.length;

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {/* The card */}
      <Panel title="The card" description="What visitors see in the project grid and at the top of the project page.">
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="space-y-5">
            <Field label="Title" htmlFor="title" required>
              <Input id="title" value={f.title} onChange={set('title')} placeholder="e.g. Tangie" required />
            </Field>

            <fieldset>
              <legend className="mb-1.5 block text-[14px] font-medium">Track</legend>
              <div className="flex flex-wrap gap-2">
                {TRACKS.map((t) => (
                  <label key={t} className={`btn cursor-pointer !px-4 !py-2 text-[14px] ring-1 ring-inset ${f.track === t ? 'bg-ink text-white ring-ink dark:bg-ink-dark dark:text-black dark:ring-ink-dark' : 'ring-hairline hover:bg-surface dark:ring-hairline-dark dark:hover:bg-black'}`}>
                    <input type="radio" name="track" value={t} checked={f.track === t} onChange={set('track')} className="sr-only" />
                    <span className={`track-dot ${TRACK_COLOUR[t]}`} aria-hidden />
                    {t}
                  </label>
                ))}
              </div>
              <p className="mt-1.5 text-[13px] muted">{TRACK_HELP[f.track]}. Sets the colour tag and the filter it appears under.</p>
            </fieldset>

            <Field
              label="Summary"
              htmlFor="summary"
              hint={f.shortDescription
                ? (summaryLeft >= 0 ? `${summaryLeft} characters left of a comfortable ${SUMMARY_IDEAL}.` : `${-summaryLeft} characters over ${SUMMARY_IDEAL}; cards may cut it short.`)
                : 'One or two sentences for the card and search results. Leave empty to use the start of the write-up.'}
            >
              <TextArea id="summary" rows={3} value={f.shortDescription} onChange={set('shortDescription')} placeholder="What it is and why it matters, in a sentence or two." />
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Date" htmlFor="date" hint="Orders the site, newest first.">
                <Input id="date" type="date" value={f.date} onChange={set('date')} />
              </Field>
              <div>
                <span className="mb-1.5 block text-[14px] font-medium">Home page</span>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 ring-1 ring-inset ring-hairline dark:ring-hairline-dark">
                  <input type="checkbox" checked={f.isFeatured} onChange={set('isFeatured')} className="h-4 w-4 accent-[#1D1D1F] dark:accent-[#F5F5F7]" />
                  <span className="text-[15px]">Feature this project</span>
                </label>
                <p className="mt-1.5 text-[13px] muted">The newest featured projects show on the home page.</p>
              </div>
            </div>
          </div>

          {/* Cover */}
          <div>
            <span className="mb-1.5 block text-[14px] font-medium">Cover image <span className="muted font-normal">(required)</span></span>
            <div className="aspect-[4/3] overflow-hidden rounded-[18px] bg-surface ring-1 ring-hairline dark:bg-black dark:ring-hairline-dark">
              {f.thumbnailUrl
                ? <img src={f.thumbnailUrl} alt="Cover preview, cropped as on the project cards" className="h-full w-full object-cover" />
                : <div className="flex h-full items-center justify-center px-6 text-center text-[13px] muted">No cover yet</div>}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <UploadButton label={f.thumbnailUrl ? 'Replace' : 'Upload'} busy={busy === 'cover'} onFiles={(files) => upload('cover', files.slice(0, 1), (url) => setF((s) => ({ ...s, thumbnailUrl: url })))} />
            </div>
            <label htmlFor="cover-url" className="mt-3 block text-[13px] muted">Or a path or link</label>
            <Input id="cover-url" value={f.thumbnailUrl} onChange={set('thumbnailUrl')} placeholder="/covers/name.jpg" className="mt-1 !py-2 text-[14px]" />
            <p className="mt-2 text-[13px] leading-snug muted">1600 × 1000 works best. Cards show it at 4:3; keep the subject in the middle.</p>
          </div>
        </div>
      </Panel>

      {/* Quick facts */}
      <Panel title="Quick facts" description="Shown beside the title on the project page. All optional.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Your role" htmlFor="role"><Input id="role" value={f.role} onChange={set('role')} placeholder="e.g. Tech lead, DevOps and data" /></Field>
          <Field label="Team" htmlFor="team"><Input id="team" value={f.team} onChange={set('team')} placeholder="e.g. 6 people" /></Field>
          <Field label="Stack" htmlFor="stack" hint="Separate with commas." className="sm:col-span-2">
            <Input id="stack" value={f.stack} onChange={set('stack')} placeholder="SwiftUI, Core ML, Vapor" />
          </Field>
        </div>

        <div className="mt-6">
          <span className="mb-1.5 block text-[14px] font-medium">Links</span>
          <div className="space-y-2">
            {f.links.map((l, i) => (
              <div key={i} className="grid gap-2 sm:grid-cols-[12rem_minmax(0,1fr)_auto]">
                <Input aria-label={`Link ${i + 1} label`} value={l.label} onChange={(e) => setLink(i, { label: e.target.value })} placeholder="Label, e.g. App Store" />
                <Input aria-label={`Link ${i + 1} address`} value={l.url} onChange={(e) => setLink(i, { url: e.target.value })} placeholder="https://" />
                <button type="button" className={smallDanger} onClick={() => setF((s) => ({ ...s, links: s.links.filter((_, j) => j !== i) }))}>Remove</button>
              </div>
            ))}
          </div>
          <button type="button" className={`${smallQuiet} mt-3`} onClick={() => setF((s) => ({ ...s, links: [...s.links, { label: '', url: '' }] }))}>Add link</button>
        </div>
      </Panel>

      {/* Media */}
      <Panel title="Gallery and video" description="Screens, figures and photos below the cover. Captions show on hover and in the viewer.">
        {f.gallery.length > 0 ? (
          <ol className="space-y-3">
            {f.gallery.map((m, i) => (
              <li key={`${m.url}-${i}`} className="grid items-center gap-3 rounded-2xl p-3 ring-1 ring-inset ring-hairline dark:ring-hairline-dark sm:grid-cols-[5.5rem_minmax(0,1fr)_auto]">
                <div className="h-20 w-[5.5rem] overflow-hidden rounded-xl bg-surface dark:bg-black">
                  {m.url && <img src={m.url} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="space-y-2">
                  <Input aria-label={`Image ${i + 1} caption`} value={m.caption} onChange={(e) => setGallery(i, { caption: e.target.value })} placeholder="Caption" className="!py-2 text-[14px]" />
                  <div className="flex items-center gap-3">
                    <input
                      aria-label={`Image ${i + 1} path or link`}
                      value={m.url}
                      onChange={(e) => setGallery(i, { url: e.target.value })}
                      onBlur={(e) => remeasure(i, e.target.value)}
                      className={`${inputClass} !py-1.5 text-[13px]`}
                    />
                    <span className="shrink-0 text-[12px] tabular-nums muted">{m.w && m.h ? `${m.w} × ${m.h}` : 'size unknown'}</span>
                  </div>
                </div>
                <div className="flex gap-1.5 sm:flex-col">
                  <button type="button" className={smallQuiet} onClick={() => moveGallery(i, -1)} disabled={i === 0} aria-label={`Move image ${i + 1} up`}>↑</button>
                  <button type="button" className={smallQuiet} onClick={() => moveGallery(i, 1)} disabled={i === f.gallery.length - 1} aria-label={`Move image ${i + 1} down`}>↓</button>
                  <button type="button" className={smallDanger} onClick={() => removeGallery(i)} aria-label={`Remove image ${i + 1}`}>×</button>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="rounded-2xl bg-surface px-5 py-6 text-center text-[14px] muted dark:bg-black">No gallery images yet.</p>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          <UploadButton label="Upload images" multiple busy={busy === 'gallery'} onFiles={(files) => upload('gallery', files, addGallery)} />
          <button type="button" className={smallQuiet} onClick={() => setF((s) => ({ ...s, gallery: [...s.gallery, { url: '', caption: '' }] }))}>Add by path or link</button>
        </div>

        <div className="mt-8 grid gap-5 border-t pt-6 rule sm:grid-cols-2">
          <Field label="Video clip" htmlFor="video" hint="Optional. A short muted loop that replaces the cover on the project page.">
            <Input id="video" value={f.videoUrl} onChange={set('videoUrl')} placeholder="/projects/name/clip.mp4" />
          </Field>
          <Field label="Video poster" htmlFor="poster" hint="The still shown before the clip plays.">
            <Input id="poster" value={f.videoPoster} onChange={set('videoPoster')} placeholder="/projects/name/clip-poster.jpg" />
          </Field>
        </div>
      </Panel>

      {/* Write-up */}
      <Panel title="Write-up" description="The full story on the project page. Use headings for The problem, How it works, What I did and Result.">
        <div className="editor-container">
          <CKEditor
            editor={ClassicEditor}
            data={initial.description}
            config={{ extraPlugins: [EditorUploadPlugin] }}
            onChange={(event, editor) => setF((s) => ({ ...s, description: editor.getData() }))}
          />
        </div>
      </Panel>

      <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-end gap-3 rounded-full bg-white/85 p-2 pl-5 shadow-lg ring-1 ring-hairline backdrop-blur dark:bg-surface-dark/85 dark:ring-hairline-dark">
        {error && <p role="alert" className="mr-auto text-[14px] text-red-700 dark:text-red-400">{error}</p>}
        <button type="submit" className="btn-primary" disabled={saving || !!busy}>{saving ? 'Saving…' : submitLabel}</button>
      </div>
    </form>
  );
};

export default ProjectEditor;
