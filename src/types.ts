export interface SiteConfig {
  projectSettings: {
    organizationName: string;
    shortName: string;
    mainColor: string;
    secondaryColor: string;
    backgroundColor: string;
    textColor: string;
    typography: string;
  };
  navigation: {
    headerLogo: string;
    /** A link with `children` renders as a dropdown; its own id is never navigated to. */
    centerLinks: Array<{
      label: string;
      href: string;
      id: string;
      children?: Array<{ label: string; id: string }>;
    }>;
    specialLink: {
      label: string;
      href: string;
      id: string;
      style: string;
    };
  };
  hero: {
    /** One entry per rendered line of the hero H1. Each animates in on its own. */
    headline_lines: string[];
    subheading: string;
    object_3d_file: string;
    action: string;
    stats: Array<{ value: string; label: string }>;
  };
}

/** Org-wide contact details — the single source of truth is src/data/contact.json. */
export interface ContactInfo {
  email: string;
  location: {
    name: string;
    street: string;
    city: string;
    state: string;
    zip: string;
    /** Pre-joined one-line form, for display. */
    full: string;
    mapsUrl: string;
  };
  socials: SocialLink[];
}

export interface SocialLink {
  id: string;
  label: string;
  handle: string;
  /** lucide-react icon name — see SOCIAL_ICONS in src/lib/contact.ts. */
  icon: string;
  url: string;
}

export interface Pillar {
  id: string;
  title: string;
  icon: string;
  description: string;
}

export interface HistoryItem {
  year: string;
  event: string;
}

export interface Officer {
  /** Also the headshot filename slug — see src/lib/profilePhotos.ts. */
  id: string;
  name: string;
  title: string;
  /** Undergrad year, free text — "'26", "Senior", whatever reads best. */
  year: string;
  /** Empty arrays render nothing. */
  majors: string[];
  minors: string[];
  bio: string;
  email: string;
  /** Full URL; empty string hides the button. */
  linkedin: string;
  /** Full URL; empty string hides the button. */
  instagram: string;
  committee: string;
}

/** A former executive board member, listed on the Alumni page. */
export interface Alumnus {
  name: string;
  /** Full URL; empty string hides the link. */
  linkedin: string;
  /** Every position held, one entry per title — "President", "VP of Finance", … */
  titles: string[];
  /**
   * Every semester active: season code + 2-digit year — "AU25", "SP26", "SU26".
   * Sorted chronologically (SP < SU < AU within a year). Anything else still
   * shows as written but sorts last.
   */
  terms: string[];
}

/** The recurring general body meeting — lives in src/data/general.json. */
export interface GeneralMeeting {
  title: string;
  /** Free text, e.g. "Every Wednesday". */
  date: string;
  /** Pre-formatted for display, e.g. "7:00 PM". */
  time: string;
  location: string;
}

/** Shape of src/data/calendar.json — read it through src/lib/calendar.ts. */
export interface CalendarConfig {
  /** Shown as the iframe's accessible title. */
  title: string;
  /** Google Calendar embed URL; empty string shows a placeholder. */
  embedUrl: string;
}

/** A past event on the Events Archive page — lives in src/data/eventsArchive.json. */
export interface ArchivedEvent {
  /** Unique key; also a good name for the event's image file. */
  id: string;
  title: string;
  /** Free text — "Oct 2025", "AU25", whatever reads best. Empty string hides it. */
  date: string;
  /**
   * A filename in src/assets/events-archive/ ("networking-night.webp") or a full
   * https:// URL. Empty, or a name with no matching file, shows a placeholder.
   */
  image: string;
  bio: string;
  /** Full URL for more information; empty string hides the button. */
  link: string;
}

/** A byline on a UES Economic Review article. */
export interface ReviewAuthor {
  name: string;
  /** Free text — "'27", "Senior", "Economics & Data Analytics". Empty string hides it. */
  details: string;
}

/**
 * A published UES Economic Review piece. Today these come from
 * src/data/economicReview.json; once Supabase is connected they come from the
 * `review_articles` table — read them only through src/lib/economicReview.ts
 * so the switch is invisible to components.
 */
export interface ReviewArticle {
  /** Stable unique key. Will be the database row id. */
  id: string;
  title: string;
  /** Empty string hides it. */
  subtitle: string;
  authors: ReviewAuthor[];
  /** ISO calendar date, "2026-11-18". */
  publishedAt: string;
  /** One section per article — "Policy", "Research", "Markets", … Drives the filter chips. */
  category: string;
  /** Issue label, "Vol. 1 · Fall 2026". Empty string hides it. */
  issue: string;
  /** One or two sentences, shown on the card and above the body. */
  abstract: string;
  /**
   * Plain text. Blank lines separate paragraphs; a paragraph starting with
   * "## " is a section heading and one starting with "> " is a pull quote.
   * Never rendered as HTML, so it is safe to accept from submitters.
   */
  body: string;
  /** Full paper PDF; empty string hides the download button. */
  pdfUrl: string;
  /** The first featured article leads the page. */
  featured: boolean;
}

/** A reader comment on a ReviewArticle — the future `review_comments` table. */
export interface ReviewComment {
  id: string;
  articleId: string;
  authorName: string;
  body: string;
  /** ISO timestamp. */
  createdAt: string;
}

export interface CaseTrack {
  id: string;
  name: string;
  focus: string;
}

export interface PrizeItem {
  place: string;
  amount: string;
  perks: string;
}

export interface TimelineStep {
  date: string;
  title: string;
  desc: string;
}

/** Shape of src/data/fedChallenge.json — the Buckeye Fed Challenge page. */
export interface FedChallengeInfo {
  title: string;
  /** Free text, e.g. "Spring 2027". Empty string hides it. */
  season: string;
  tagline: string;
  about: string;
  /** External page for more information; an empty `url` hides the button. */
  link: { label: string; url: string };
  /** Empty array hides the section. */
  highlights: Array<{ title: string; desc: string }>;
  /** Empty array hides the section. */
  timeline: TimelineStep[];
}

export interface Sponsor {
  name: string;
  logo: string;
}

export interface ResourceItem {
  id: string;
  title: string;
  category: string;
  author: string;
  downloadUrl: string;
  format: string;
  size: string;
  description: string;
}

export interface FAQItem {
  id: string;
  category: string;
  q: string;
  a: string;
}

/** One headline figure on a region card. Pre-formatted for display — see EconomicRegion. */
export interface RegionIndicator {
  label: string;
  value: string;
}

/** A named economy listed inside a region card, largest first. */
export interface RegionEconomy {
  name: string;
  gdp: string;
}

/**
 * A clickable macro-region on the hero Earth.
 *
 * Every figure is stored **pre-formatted as a string** ("$35.0T", "1.9%"), the
 * same way general.json stores the meeting `time`. The numbers come from a single
 * World Bank WDI release and are never recomputed here, so there is nothing for
 * the component to round, scale or localise — and no way for it to quietly
 * change a published value. An empty `indicators` array renders as "no data
 * reported".
 *
 * `indicators` and `economies` are generated — run `npm run refresh:data`
 * rather than editing them by hand. `blurb` and `pin` are authored and the
 * generator never touches them.
 */
export interface EconomicRegion {
  id: string;
  name: string;
  blurb: string;
  /**
   * Unit vector in the glTF model's local frame, marking where this region's
   * pin stands on the globe.
   *
   * It does three jobs at once, which is why there is only one of them: the pin
   * is planted along it, the hit test measures the cursor against the pin's
   * projection, and selecting the region turns this direction to face the
   * camera. It is each region's GDP-weighted centre, snapped onto mesh terrain
   * so no pin floats over open water — see docs/3D_MODEL_VIEWER.md.
   */
  pin: number[];
  indicators: RegionIndicator[];
  economies: RegionEconomy[];
}

/** Shape of src/data/economicRegions.json. */
export interface EconomicRegionsFile {
  meta: {
    source: string;
    sourceUrl: string;
    vintage: string;
    units: string;
    note: string;
  };
  regions: EconomicRegion[];
}
