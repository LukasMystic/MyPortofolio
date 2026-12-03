// Updates the live CV and adds new projects from data/cv.js and data/projects.js.
//
//   npm run content:update -- --dry-run   # show what would change, write nothing
//   npm run content:update                # back up, then apply
//   npm run content:update -- --refresh   # also overwrite projects from data/projects.js that
//                                         # already exist (use after editing their text here)
//
// Safe by design:
// - Saves a JSON backup of the current CV and projects to backups/ before writing.
// - Keeps your profile picture and any certification links already in the database.
// - Adds a project only if no project with the same title exists; never deletes projects.
// - Sets a track on existing projects that don't have one yet, or still have the retired
//   'Other' (see EXISTING_TRACKS); leaves any App/Research/Web track you chose on the admin page alone.
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cvData from '../data/cv.js';
import newProjects from '../data/projects.js';
import CV from '../models/cvModel.js';
import Project from '../models/projectModel.js';

dotenv.config();
const dryRun = process.argv.includes('--dry-run');
const refresh = process.argv.includes('--refresh');

// Tracks for the projects already on the live site (Dec 2026), by _id.
const EXISTING_TRACKS = {
  '68d3e4f37cabee5eb724352e': 'App',      // CeritaNusa
  '68d39658ed1b978ce8d5ef08': 'App',      // Med-X
  '68e4d280b6b4b99435b64acd': 'Research', // Political Sentiment Analysis Web Application
  '68d419a9bbccb9a17094d400': 'Research', // Building Damage Detection
  '68d40b9ff9a9b1193b6a8da0': 'Research', // CDSA of the 2024 presidential debate
  '68d3ee778538adf60944a1c3': 'Research', // Decision tree stacking (ICCSCI 2025)
  '68d3e8037cabee5eb7243543': 'Research', // Alzheimer's MRI benchmark
  '68d391ab7a6f62835d03b452': 'Research', // Doodle detection
  '68d428bff9edae45ae8a7ba3': 'Software', // Student Management System (C and Python)
  '68d42758f9edae45ae8a7ba0': 'Web',      // Toyland Treasure
  '68d4243375a761840578a019': 'Web',      // DIGIFEST 2025
  '68d41cd4680d2897fc3d235a': 'Web',      // Event registration platforms
  '68d40714ab3d309aaab4978e': 'Web',      // Kopi LS
  '68d3f6659f867d95cb112e88': 'Web',      // Reviving Wringinanom
};

const REPLACED_LISTS = ['education', 'experiences', 'skills', 'publications', 'awards'];
const SCALARS = ['fullName', 'headline', 'email', 'phone', 'linkedIn', 'github', 'heroIntro', 'aboutMe'];

const run = async () => {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not set. Add it to backend/.env.');
  await mongoose.connect(process.env.MONGO_URI);

  const current = await CV.findOne().lean();
  const projects = await Project.find().lean();

  // Certifications: keep the credential URL you already set for a certificate with the same name.
  const urlByName = new Map((current?.certifications || []).map((c) => [c.name.toLowerCase(), c.url]));
  const certifications = cvData.certifications.map((c) => ({
    ...c,
    url: c.url || urlByName.get(c.name.toLowerCase()) || undefined,
  }));
  const droppedCerts = (current?.certifications || []).filter(
    (c) => !cvData.certifications.some((n) => n.name.toLowerCase() === c.name.toLowerCase())
  );

  const existingTitles = new Set(projects.map((p) => p.title.trim().toLowerCase()));
  const toAdd = newProjects.filter((p) => !existingTitles.has(p.title.trim().toLowerCase()));

  console.log(`\nCV: ${current ? 'updating the existing CV' : 'no CV found, creating one'}`);
  for (const key of REPLACED_LISTS) {
    console.log(`  ${key}: ${current?.[key]?.length ?? 0} -> ${cvData[key].length}`);
  }
  console.log(`  certifications: ${current?.certifications?.length ?? 0} -> ${certifications.length}` +
    (droppedCerts.length ? ` (removing: ${droppedCerts.map((c) => c.name).join(', ')})` : ''));
  console.log(`\nProjects: ${projects.length} existing, adding ${toAdd.length}`);
  toAdd.forEach((p) => console.log(`  + ${p.title}`));
  const toRefresh = refresh ? newProjects.filter((p) => !toAdd.includes(p)) : [];
  newProjects.filter((p) => !toAdd.includes(p)).forEach((p) =>
    console.log(`  ${refresh ? '~' : '='} ${p.title} (${refresh ? 'already there, will be overwritten from data/projects.js' : 'already there, left alone; use --refresh to overwrite'})`));
  // Only fill in tracks that were never set; a track chosen on the admin page wins.
  // 'Other' was renamed to 'Web', so those are updated too. TRACK_CORRECTIONS are applied even if a
  // track is already set (they fix tracks an earlier run of this script got wrong).
  const TRACK_CORRECTIONS = { '68d428bff9edae45ae8a7ba3': 'Software' };
  const trackUpdates = projects
    .filter((p) => (
      ((!p.track || p.track === 'Other') && EXISTING_TRACKS[String(p._id)])
      || (TRACK_CORRECTIONS[String(p._id)] && p.track !== TRACK_CORRECTIONS[String(p._id)])
    ))
    .map((p) => ({ id: p._id, title: p.title, track: TRACK_CORRECTIONS[String(p._id)] || EXISTING_TRACKS[String(p._id)] }));
  console.log(`\nTracks for existing projects: setting ${trackUpdates.length}`);
  trackUpdates.forEach((u) => console.log(`  ${u.track.padEnd(8)} ${u.title}`));
  const unknown = projects.filter((p) => (!p.track || p.track === 'Other') && !EXISTING_TRACKS[String(p._id)]);
  if (unknown.length) {
    console.log(`\n${unknown.length} project(s) not in the list; set their track on the admin edit page:`);
    unknown.forEach((p) => console.log(`  - ${p.title}`));
  }

  if (dryRun) {
    console.log('\nDry run: nothing was written.');
    return;
  }

  const dir = path.resolve('backups');
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `content-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  fs.writeFileSync(file, JSON.stringify({ cv: current, projects }, null, 2));
  console.log(`\nBackup saved to ${file}`);

  const update = { certifications };
  SCALARS.forEach((k) => { update[k] = cvData[k]; });
  REPLACED_LISTS.forEach((k) => { update[k] = cvData[k]; });
  await CV.findOneAndUpdate({}, update, { upsert: true, runValidators: true });
  // A project's `date` becomes its createdAt, which orders the site newest first.
  for (const { date, ...p } of toAdd) {
    const doc = await Project.create(p);
    if (date) await Project.updateOne({ _id: doc._id }, { $set: { createdAt: new Date(date) } }, { timestamps: false });
  }
  for (const { date, ...p } of toRefresh) {
    const existing = projects.find((e) => e.title.trim().toLowerCase() === p.title.trim().toLowerCase());
    await Project.updateOne({ _id: existing._id }, { $set: { ...p, ...(date && { createdAt: new Date(date) }) } }, { timestamps: false });
  }
  for (const u of trackUpdates) {
    await Project.updateOne({ _id: u.id }, { $set: { track: u.track } }, { timestamps: false });
  }
  console.log('Done. Reload the site to see the changes.');
};

run()
  .catch((err) => { console.error(`\nUpdate failed: ${err.message}`); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
