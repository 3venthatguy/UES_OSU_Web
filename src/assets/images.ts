// UES image hub.
//
// Every image the site shows is registered here, and nowhere else imports or
// points at an image file. To find where a photo appears, or to swap one, start
// in this file.
//
//   File on disk                                   Export                            Rendered by
//   ─────────────────────────────────────────────  ────────────────────────────────  ───────────────────────────────────────
//   public/assets/logo/logo.jpeg                   LOGO.jpeg                         UESLogo.tsx
//   src/assets/b-roll/home/PanelRealTalk.webp      HOME_PHOTOS.panelRealTalk         HeroSection.tsx (hero photo)
//   src/assets/b-roll/about/GroupClub.webp         ABOUT_PHOTOS[0]                   AboutSection.tsx → PhotoCarousel
//   src/assets/b-roll/about/CaseCompPresentation   ABOUT_PHOTOS[1]                   AboutSection.tsx → PhotoCarousel
//   src/assets/b-roll/about/CollaborationThree     ABOUT_PHOTOS[2]                   AboutSection.tsx → PhotoCarousel
//   src/assets/b-roll/about/CollaborationTwo       ABOUT_PHOTOS[3]                   AboutSection.tsx → PhotoCarousel
//   src/assets/profiles/<officer id>.webp          PROFILE_PHOTOS[id]                LeadershipSection.tsx officer cards
//                                                                                    (via lib/profilePhotos.ts)
//   src/assets/events-archive/<file>               EVENT_ARCHIVE_PHOTOS[file]        EventsArchiveSection.tsx cards
//                                                                                    (via getArchivePhoto below)
//   Unsplash URLs (remote)                         EVENT_PLACEHOLDERS                reference copies; the sample entries in
//                                                                                    data/eventsArchive.json use these URLs
//
// Favicons (public/favicon-*.png, apple-touch-icon.png) are linked straight from
// index.html, which Vite rewrites for the base path, so they are not listed here.
// The hero's 3D model is not an image; it stays in src/assets/index.ts.

/* ------------------------------------------------------------------------- */
/* Shared shape for the club's own photos                                     */
/* ------------------------------------------------------------------------- */

export interface SitePhoto {
  src: string;
  /** Intrinsic pixel size. Feeds the <img> width/height so the slot reserves its box before the bytes land. */
  width: number;
  height: number;
  alt: string;
  /**
   * CSS `object-position` for any crop of this photo, i.e. where its subject is.
   * Centre is the right answer for most shots; set it when the people are
   * clearly off-centre so a tight crop keeps them in frame.
   */
  focal: string;
}

/* ------------------------------------------------------------------------- */
/* Logo. Used in: components/UESLogo.tsx                                   */
/* ------------------------------------------------------------------------- */

// Paths into `public/` are built from `import.meta.env.BASE_URL` rather than
// written root-absolute. Vite rewrites `/...` URLs it finds in index.html
// attributes, but not ones inside string literals like these, and the site
// deploys under a subpath (`/UES_OSU_Web/`), so a bare `/assets/...` would 404
// in production. BASE_URL already carries its trailing slash.
export const LOGO = {
  jpeg: `${import.meta.env.BASE_URL}assets/logo/logo.jpeg`,
} as const;

/* ------------------------------------------------------------------------- */
/* Club photos                                                                */
/* ------------------------------------------------------------------------- */

// Bundled imports, not `public/` paths: Vite fingerprints them and rewrites the
// URL for the `/UES_OSU_Web/` base on its own. Render them through
// components/Photo.tsx, which applies each photo's crop and alt text.
import panelRealTalk from './b-roll/home/PanelRealTalk.webp';
import groupClub from './b-roll/about/GroupClub.webp';
import caseCompPresentation from './b-roll/about/CaseCompPresentation.webp';
import collaborationThree from './b-roll/about/CollaborationThree.webp';
import collaborationTwo from './b-roll/about/CollaborationTwo.webp';

/** Home page. Used in: components/HeroSection.tsx (above the fold, loads at high priority). */
export const HOME_PHOTOS = {
  panelRealTalk: {
    src: panelRealTalk,
    width: 4000,
    height: 3000,
    alt: 'Four industry panelists seated in front of a lecture hall screen reading "Meet the Panelists", with a student moderator at the podium.',
    // The panel sits in the lower half under the projector screen; a centred
    // crop would spend the frame on the slide and cut off their feet.
    focal: '50% 62%',
  },
} as const satisfies Record<string, SitePhoto>;

/**
 * About page carousel, in display order. Used in: components/AboutSection.tsx
 * → components/PhotoCarousel.tsx.
 *
 * ⚠️ Weight. These are full-resolution 5472×3648 exports at 1.4–2.2 MB each.
 * The carousel loads only the current slide plus one ahead, but resizing them
 * (≈1600px on the long edge is plenty) would cut that by roughly 10×.
 */
export const ABOUT_PHOTOS: readonly SitePhoto[] = [
  {
    src: groupClub,
    width: 5472,
    height: 3648,
    alt: 'A full classroom of UES members at laptops during a working session, a countdown timer on the projector.',
    focal: '50% 60%',
  },
  {
    src: caseCompPresentation,
    width: 5472,
    height: 3648,
    alt: 'A five-person student team presenting an economics model in a classroom, its chart projected on the screen behind them.',
    focal: '50% 55%',
  },
  {
    src: collaborationThree,
    width: 5472,
    height: 3648,
    alt: 'Three students debating a problem with laptops and notes, worked econ diagrams pinned to the wall behind them.',
    focal: '50% 55%',
  },
  {
    src: collaborationTwo,
    width: 5472,
    height: 3648,
    alt: 'Two students talking through an analysis over their laptops.',
    focal: '50% 40%',
  },
];

/* ------------------------------------------------------------------------- */
/* Officer headshots. Used in: components/LeadershipSection.tsx (officer     */
/* cards and bio panel), read through lib/profilePhotos.ts                    */
/* ------------------------------------------------------------------------- */

// An officer's `id` in src/data/officers.json *is* their photo's filename:
// `"id": "devarth-patel"` resolves to profiles/devarth-patel.webp. Adding an
// officer means dropping a file in that folder; nothing in this file changes.
//
// Eager so every headshot is resolved at build time, since the About grid
// renders all of them at once. Extensions beyond .webp are matched too, so a
// future .jpg or .avif drop-in still lands.
const profileModules = import.meta.glob('./profiles/*.{webp,jpg,jpeg,png,avif}', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

/** Officer id (filename without extension) → bundled URL. */
export const PROFILE_PHOTOS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(profileModules).map(([path, url]) => [
    path.split('/').pop()!.replace(/\.[^.]+$/, ''),
    url,
  ]),
);

/* ------------------------------------------------------------------------- */
/* Events archive photos. Used in: components/EventsArchiveSection.tsx       */
/* ------------------------------------------------------------------------- */

// An archived event's `image` in src/data/eventsArchive.json is either a
// filename in ./events-archive/ ("networking-night.webp") or a full URL.
// Adding a photo means dropping a file in that folder; nothing here changes.
const archiveModules = import.meta.glob('./events-archive/*.{webp,jpg,jpeg,png,avif}', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

/** Filename (with extension) → bundled URL. */
export const EVENT_ARCHIVE_PHOTOS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(archiveModules).map(([path, url]) => [path.split('/').pop()!, url]),
);

/**
 * URL for an archived event's `image` field: remote URLs pass through, bare
 * filenames resolve against src/assets/events-archive/. `undefined` when empty
 * or unmatched, so the card shows its placeholder rather than a broken image.
 */
export function getArchivePhoto(image: string): string | undefined {
  const value = image.trim();
  if (!value) return undefined;
  if (/^https?:\/\//i.test(value)) return value;
  return EVENT_ARCHIVE_PHOTOS[value];
}

/* ------------------------------------------------------------------------- */
/* Event placeholders. Not imported anywhere                                  */
/* ------------------------------------------------------------------------- */

// Stock photos. The sample entries in data/eventsArchive.json point at these
// same URLs directly; delete this block once those samples are replaced.
export const EVENT_PLACEHOLDERS = {
  caseCompKickoff: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&q=80&w=600',
  fedReservePanel: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&q=80&w=600',
  econometricsWorkshop: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&q=80&w=600',
  networkingNight: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80&w=600',
} as const;
