// The CV editor: profile, education, experience, papers, awards, certifications and skills.
// Everything here feeds the home page and the About section of the site.
import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

import LoadingSpinner from '../components/LoadingSpinner';
import {
  PageHeader, Panel, Field, Input, TextArea, Select, Modal, Toast, EmptyState, smallQuiet, smallDanger,
} from '../components/admin/ui';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

const stripHtml = (html = '') => html.replace(/<[^>]*>?/gm, '').replace(/&nbsp;/g, ' ').trim();

const EXPERIENCE_TYPES = ['Work', 'Organization', 'Program', 'Volunteer'];

// One description per kind of CV entry: its API endpoint, its form fields and how a row reads.
const KINDS = {
  education: {
    noun: 'education',
    fields: [
      { k: 'institution', label: 'Institution', required: true, placeholder: 'BINUS University' },
      { k: 'degree', label: 'Degree or programme', required: true, placeholder: 'Computer Science, Intelligent Systems stream, GPA 3.99 / 4.00' },
      { k: 'dateRange', label: 'Dates', required: true, placeholder: '2023 to 2027' },
    ],
    title: (x) => x.institution,
    lines: (x) => [x.degree, x.dateRange],
  },
  experiences: {
    noun: 'experience',
    fields: [
      { k: 'title', label: 'Role', required: true, placeholder: 'Junior iOS Developer' },
      { k: 'organization', label: 'Organisation', required: true, placeholder: 'Apple Developer Academy @BINUS' },
      { k: 'dateRange', label: 'Dates', required: true, placeholder: 'Mar 2026 to present' },
      { k: 'type', label: 'Type', required: true, options: EXPERIENCE_TYPES },
      { k: 'responsibilities', label: 'What you did', list: true, rows: 6, hint: 'One point per line. <b>bold</b> is allowed.' },
    ],
    title: (x) => x.title,
    lines: (x) => [[x.organization, x.type].filter(Boolean).join(', '), x.dateRange],
    bullets: (x) => x.responsibilities,
  },
  publications: {
    noun: 'paper',
    fields: [
      { k: 'title', label: 'Paper title', required: true },
      { k: 'authors', label: 'Authors', placeholder: 'Rahayu, A., & Teguh, S. P.' },
      { k: 'venue', label: 'Venue', placeholder: 'ICoDiT 2026, Springer CCIS' },
      { k: 'year', label: 'Year', placeholder: '2026' },
      { k: 'status', label: 'Status', placeholder: 'Published, Presented, Accepted, In progress' },
      { k: 'url', label: 'Link', placeholder: 'https://' },
    ],
    title: (x) => x.title,
    lines: (x) => [x.authors, [x.venue, x.year, x.status].filter(Boolean).join(', ')],
  },
  awards: {
    noun: 'award',
    fields: [
      { k: 'title', label: 'Award or competition', required: true, placeholder: 'ICPAPS 2026, Universitas Gadjah Mada' },
      { k: 'result', label: 'Result', placeholder: 'Best Paper Award, or 3rd place' },
      { k: 'year', label: 'Year', placeholder: '2026' },
      { k: 'description', label: 'One sentence on what it was for', rows: 3 },
    ],
    title: (x) => x.title,
    lines: (x) => [[x.result, x.year].filter(Boolean).join(', '), x.description],
  },
  certifications: {
    noun: 'certification',
    fields: [
      { k: 'name', label: 'Certification', required: true },
      { k: 'issuer', label: 'Issued by', required: true },
      { k: 'url', label: 'Credential link', placeholder: 'https://' },
    ],
    title: (x) => x.name,
    lines: (x) => [x.issuer],
    link: (x) => x.url,
  },
};

const SECTIONS = [
  { kind: 'education', title: 'Education' },
  { kind: 'experiences', title: 'Experience', description: 'Work, programmes, organisations and volunteering. New entries go to the top.' },
  { kind: 'publications', title: 'Papers' },
  { kind: 'awards', title: 'Awards and competitions', description: 'Best paper awards, competition placings and similar.' },
  { kind: 'certifications', title: 'Certifications' },
];

const NAV = [['profile', 'Profile'], ...SECTIONS.map((s) => [s.kind, s.title]), ['skills', 'Skills']];

// The add/edit form for one entry, built from its KINDS description.
const EntryForm = ({ kind, item, onSave, saving }) => {
  const spec = KINDS[kind];
  const [v, setV] = useState(() => {
    const out = { ...item };
    spec.fields.forEach((f) => { if (f.list) out[f.k] = (item[f.k] || []).join('\n'); });
    return out;
  });
  const submit = (e) => {
    e.preventDefault();
    const out = { ...v };
    spec.fields.forEach((f) => {
      if (f.list) out[f.k] = String(v[f.k] || '').split('\n').map((s) => s.trim()).filter(Boolean);
      else if (typeof out[f.k] === 'string') out[f.k] = out[f.k].trim();
    });
    onSave(out);
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      {spec.fields.map((f) => {
        const id = `entry-${f.k}`;
        const common = { id, value: v[f.k] || '', required: f.required, placeholder: f.placeholder, onChange: (e) => setV({ ...v, [f.k]: e.target.value }) };
        return (
          <Field key={f.k} label={f.label} htmlFor={id} hint={f.hint} required={f.required}>
            {f.options ? (
              <Select {...common}>
                <option value="">Choose…</option>
                {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
              </Select>
            ) : f.rows ? <TextArea {...common} rows={f.rows} /> : <Input {...common} />}
          </Field>
        );
      })}
      <div className="flex justify-end pt-2">
        <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
      </div>
    </form>
  );
};

const EntryList = ({ kind, items, onEdit, onDelete }) => {
  const spec = KINDS[kind];
  if (!items?.length) return <EmptyState>Nothing here yet.</EmptyState>;
  return (
    <ul className="divide-y rule border-y">
      {items.map((x) => (
        <li key={x._id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-[17px] font-semibold">{spec.title(x)}</p>
            {spec.lines(x).filter(Boolean).map((l, i) => <p key={i} className="text-[14px] muted">{l}</p>)}
            {spec.link?.(x) && <a href={spec.link(x)} target="_blank" rel="noopener noreferrer" className="link text-[14px]">View credential</a>}
            {spec.bullets?.(x)?.length > 0 && (
              <ul className="mt-2 list-disc space-y-1 pl-5 text-[14px]">
                {spec.bullets(x).map((b, i) => <li key={i}>{stripHtml(b)}</li>)}
              </ul>
            )}
          </div>
          <div className="flex shrink-0 gap-2">
            <button type="button" className={smallQuiet} onClick={() => onEdit(x)}>Edit</button>
            <button type="button" className={smallDanger} onClick={() => onDelete(x)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
};

const ManageCvPage = () => {
  const [cv, setCv] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [editing, setEditing] = useState(null); // { kind, item }
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'success' });
  const clearToast = useCallback(() => setToast({ message: '', type: 'success' }), []);
  const ok = (message) => setToast({ message, type: 'success' });
  const fail = (message) => setToast({ message, type: 'error' });

  const load = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_BASE_URL}/api/cv`);
      setCv(data);
    } catch (err) {
      console.error('CV load failed:', err);
      setLoadError('The CV could not be loaded. Check that the server is running, then reload.');
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const setField = (k) => (e) => setCv({ ...cv, [k]: e.target.value });

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { fullName, email, phone, linkedIn, github, aboutMe, headline, heroIntro } = cv;
      await axios.put(`${API_BASE_URL}/api/cv`, { fullName, email, phone, linkedIn, github, aboutMe, headline, heroIntro });
      ok('Profile saved');
    } catch { fail('Could not save the profile.'); } finally { setSaving(false); }
  };

  const changePhoto = (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        await axios.put(`${API_BASE_URL}/api/cv/profile-picture`, { image: reader.result });
        await load();
        ok('Photo updated');
      } catch { fail('Could not upload the photo.'); }
    };
    reader.readAsDataURL(file);
  };

  const saveEntry = async (item) => {
    const { kind } = editing;
    setSaving(true);
    try {
      if (item._id) await axios.put(`${API_BASE_URL}/api/cv/${kind}/${item._id}`, item);
      else await axios.post(`${API_BASE_URL}/api/cv/${kind}`, item);
      await load();
      setEditing(null);
      ok(`${KINDS[kind].noun[0].toUpperCase()}${KINDS[kind].noun.slice(1)} saved`);
    } catch { fail(`Could not save the ${KINDS[kind].noun}.`); } finally { setSaving(false); }
  };

  const deleteEntry = async (kind, item) => {
    const name = KINDS[kind].title(item);
    if (!window.confirm(`Delete "${name}"? This can't be undone.`)) return;
    try {
      await axios.delete(`${API_BASE_URL}/api/cv/${kind}/${item._id}`);
      await load();
      ok('Deleted');
    } catch { fail(`Could not delete the ${KINDS[kind].noun}.`); }
  };

  // Skills
  const addCategory = async (e) => {
    e.preventDefault();
    const category = e.target.elements.category.value.trim();
    if (!category) return;
    try {
      await axios.post(`${API_BASE_URL}/api/cv/skills/category`, { category });
      e.target.reset();
      await load();
      ok('Group added');
    } catch (err) { fail(err.response?.data?.message || 'Could not add the group.'); }
  };
  const deleteCategory = async (cat) => {
    if (!window.confirm(`Delete the "${cat.category}" group and its ${cat.items.length} skills?`)) return;
    try {
      await axios.delete(`${API_BASE_URL}/api/cv/skills/category/${cat._id}`);
      await load();
      ok('Group deleted');
    } catch { fail('Could not delete the group.'); }
  };
  const addSkill = async (e, cat) => {
    e.preventDefault();
    const item = e.target.elements.skill.value.trim();
    if (!item) return;
    try {
      await axios.post(`${API_BASE_URL}/api/cv/skills/${cat._id}`, { item });
      e.target.reset();
      await load();
    } catch { fail('Could not add the skill.'); }
  };
  const deleteSkill = async (cat, index) => {
    try {
      await axios.delete(`${API_BASE_URL}/api/cv/skills/${cat._id}/${index}`);
      await load();
    } catch { fail('Could not remove the skill.'); }
  };

  if (loading) return <div className="flex min-h-[50vh] items-center justify-center"><LoadingSpinner /></div>;
  if (loadError || !cv) return <div className="py-6"><p role="alert" className="text-[17px] muted">{loadError || 'No CV found.'}</p></div>;

  return (
    <div className="pb-24">
      <Link to="/admin" className="link text-[14px]">← Admin</Link>
      <div className="mt-6">
        <PageHeader
          eyebrow="Admin"
          title="CV"
          description="Everything here appears on the home page. The downloadable PDFs are separate: build them from cv-source."
        />
      </div>

      <nav aria-label="CV sections" className="sticky top-16 z-10 -mx-2 mb-8 flex gap-1 overflow-x-auto rounded-full bg-paper/85 p-1.5 backdrop-blur dark:bg-black/85">
        {NAV.map(([id, label]) => (
          <a key={id} href={`#${id}`} className="shrink-0 rounded-full px-3.5 py-1.5 text-[14px] muted hover:bg-surface hover:text-ink dark:hover:bg-surface-dark dark:hover:text-ink-dark">{label}</a>
        ))}
      </nav>

      <div className="space-y-6">
        <Panel id="profile" title="Profile" description="Your name, contact details and the words at the top of the home page.">
          <div className="mb-6 flex items-center gap-5">
            <img src={cv.profilePictureUrl} alt="Your profile photo" className="h-20 w-20 rounded-full object-cover ring-1 ring-hairline dark:ring-hairline-dark" />
            <label className={`${smallQuiet} cursor-pointer`}>
              Change photo
              <input type="file" accept="image/*" className="sr-only" onChange={changePhoto} />
            </label>
          </div>
          <form onSubmit={saveProfile} className="space-y-5">
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Full name" htmlFor="fullName" required><Input id="fullName" value={cv.fullName || ''} onChange={setField('fullName')} required /></Field>
              <Field label="Headline" htmlFor="headline" hint="Under your name, e.g. iOS developer and AI researcher."><Input id="headline" value={cv.headline || ''} onChange={setField('headline')} /></Field>
              <Field label="Email" htmlFor="email" required><Input id="email" type="email" value={cv.email || ''} onChange={setField('email')} required /></Field>
              <Field label="Phone" htmlFor="phone"><Input id="phone" value={cv.phone || ''} onChange={setField('phone')} /></Field>
              <Field label="LinkedIn" htmlFor="linkedIn"><Input id="linkedIn" value={cv.linkedIn || ''} onChange={setField('linkedIn')} placeholder="https://www.linkedin.com/in/…" /></Field>
              <Field label="GitHub" htmlFor="github"><Input id="github" value={cv.github || ''} onChange={setField('github')} placeholder="https://github.com/…" /></Field>
            </div>
            <Field label="Intro" htmlFor="heroIntro" hint="One or two sentences at the top of the home page.">
              <TextArea id="heroIntro" rows={2} value={cv.heroIntro || ''} onChange={setField('heroIntro')} />
            </Field>
            <Field label="About" htmlFor="aboutMe" required hint="Shown in the About section. Write each paragraph as <p>…</p>.">
              <TextArea id="aboutMe" rows={8} value={cv.aboutMe || ''} onChange={setField('aboutMe')} className="font-mono text-[13px]" required />
            </Field>
            <div className="flex justify-end">
              <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</button>
            </div>
          </form>
        </Panel>

        {SECTIONS.map(({ kind, title, description }) => (
          <Panel
            key={kind}
            id={kind}
            title={title}
            description={description}
            actions={<button type="button" className={smallQuiet} onClick={() => setEditing({ kind, item: {} })}>Add {KINDS[kind].noun}</button>}
          >
            <EntryList kind={kind} items={cv[kind]} onEdit={(item) => setEditing({ kind, item })} onDelete={(item) => deleteEntry(kind, item)} />
          </Panel>
        ))}

        <Panel id="skills" title="Skills" description="Grouped as they appear on the site. Remove a skill with its ×.">
          <div className="space-y-4">
            {cv.skills.map((cat) => (
              <div key={cat._id} className="rounded-2xl p-5 ring-1 ring-inset ring-hairline dark:ring-hairline-dark">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="text-[17px] font-semibold">{cat.category}</h3>
                  <button type="button" className={smallDanger} onClick={() => deleteCategory(cat)}>Delete group</button>
                </div>
                <ul className="mb-4 flex flex-wrap gap-2">
                  {cat.items.map((item, i) => (
                    <li key={`${item}-${i}`} className="inline-flex items-center gap-1 rounded-full bg-surface py-1 pl-3 pr-1 text-[14px] dark:bg-black">
                      {item}
                      <button type="button" onClick={() => deleteSkill(cat, i)} aria-label={`Remove ${item}`} className="inline-flex h-6 w-6 items-center justify-center rounded-full muted hover:bg-hairline hover:text-ink dark:hover:bg-hairline-dark dark:hover:text-ink-dark">×</button>
                    </li>
                  ))}
                </ul>
                <form onSubmit={(e) => addSkill(e, cat)} className="flex gap-2">
                  <Input name="skill" aria-label={`Add a skill to ${cat.category}`} placeholder="Add a skill" className="!py-2 text-[14px]" />
                  <button type="submit" className={smallQuiet}>Add</button>
                </form>
              </div>
            ))}
          </div>
          <form onSubmit={addCategory} className="mt-6 flex gap-2 border-t pt-6 rule">
            <Input name="category" aria-label="New skill group" placeholder="New group, e.g. Hardware" className="!py-2 text-[14px]" />
            <button type="submit" className={smallQuiet}>Add group</button>
          </form>
        </Panel>
      </div>

      {editing && (
        <Modal title={`${editing.item._id ? 'Edit' : 'Add'} ${KINDS[editing.kind].noun}`} onClose={() => setEditing(null)}>
          <EntryForm kind={editing.kind} item={editing.item} onSave={saveEntry} saving={saving} />
        </Modal>
      )}
      <Toast message={toast.message} type={toast.type} onClear={clearToast} />
    </div>
  );
};

export default ManageCvPage;
