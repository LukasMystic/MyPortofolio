// Every project belongs to one track: App (iOS, mobile and games), Research, Web (website development)
// or Software (desktop and command-line programs). 'Other' is a retired value that may still be in
// old data; treat it as Web.
export const TRACKS = ['App', 'Research', 'Web', 'Software'];
export const trackOf = (project) => {
  const t = project?.track;
  return TRACKS.includes(t) ? t : 'Web';
};
