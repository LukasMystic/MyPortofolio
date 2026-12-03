# Design notes (December 2026 redesign)

Apple-style and quiet, so the work carries the page.

## Four tracks
Every project belongs to one track, and the colour tells you which:

| Token | Light | Dark | Used for |
|---|---|---|---|
| `app` | `#C93D1D` | `#FF6A45` | iOS, mobile and game work (a nod to Swift orange) |
| `research` | `#4646D8` | `#8A8CFF` | Research, papers, links |
| `web` | `#17804F` | `#4ADE9A` | Website development |
| `software` | `#0E7490` | `#5CC8E0` | Desktop and command-line programs |

The hero states the two main tracks in two lines, each ending in its colour. Project tags, filters
and paper status labels reuse the same colours. All four pass 4.5:1 contrast as small text. Keep the colours to these jobs; don't use
them as decoration.

## Neutrals
`paper` #FBFBFD / #000, `ink` #1D1D1F / #F5F5F7, `graphite` #6E6E73 / #A1A1A6,
`hairline` #D2D2D7 / #2C2C2E, `surface` #F2F2F5 / #1C1C1E.

## Type
System font stack (SF Pro on Apple devices, Inter or Helvetica elsewhere). Big headlines use
tight tracking (`tracking-display`); body text is 15 to 19 px. Sentence case everywhere.

## Motion (Framer Motion, December 2026)
The site should feel alive. Everything uses one easing curve (`EASE` in
`src/components/motionTokens.js`) and the building blocks in `src/components/motion.jsx`:
`Reveal` and `Stagger` for scroll-in, `SplitWords` for headlines, `CountUp` for stats,
`TiltCard` for 3D hover with glare, `ScrollProgress` for the top bar.

- Hero: headline words rise in; two rows of project covers drift in opposite directions
  (CSS marquee, pauses on hover) and move with scroll; soft colour fields drift behind.
- Work tiles: 3D tilt, image zoom, stack chips slide up, a "View" bubble follows the pointer.
  Filtering animates the pill and the grid layout.
- Timeline draws itself as you scroll; routes cross-fade; gallery images stagger in.
- `MotionConfig reducedMotion="user"` plus CSS media queries turn it down for visitors who
  ask for reduced motion. Keep it that way when adding effects.

## Content
- Projects have a `track` field (App, Research, Web, Software); set it in the admin project form.
- The CV has `headline`, `heroIntro`, `publications` and `awards`; edit them on /admin/cv.
- `backend/data/cv.js` and `backend/data/projects.js` hold the December 2026 content;
  `npm run content:update` in backend/ applies it to the database (see that script's header).
- CV PDFs live in `public/cv/`. `public/CV.pdf` is a copy of the iOS CV so old links still work.

## Accessibility
- Header switch turns all animation off (moving cover wall, drifting glows, shimmer); it starts
  from the system's reduced-motion setting and is remembered per browser.
- Skip link, visible focus rings, and `aria-current` on the nav item for the section in view.
- Filters are toggle buttons (`aria-pressed`) with a live count for screen readers.
- The image viewer traps focus, closes on Esc and returns focus to the image you opened.
- Form errors are announced (`role="alert"`); success is a status message.
- Higher-contrast text for `prefers-contrast: more`. All text colours pass 4.5:1.
- The cursor ring is decorative: the normal cursor always stays visible.
