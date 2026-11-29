import type { Variants } from 'motion/react';

/**
 * Shared motion vocabulary. Timings live here rather than inline so the reveal
 * cadence and the page slide stay in the same rhythm as each other.
 *
 * Every factory takes `reduce` (from `useReducedMotion()`) and collapses to a
 * zero-duration, zero-offset variant when it is set — matching the pattern the
 * officer cards already use in AboutSection.
 */

/** Ease-out-expo. Fast departure, long settle — reads as "arriving", not "sliding". */
export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Seconds between sibling cards in a staggered grid. */
export const REVEAL_STAGGER = 0.06;

/** How far a revealing element starts below its resting position, in px. */
const REVEAL_OFFSET = 28;

/**
 * A block that fades up as one piece.
 *
 * Also used by `<RevealItem>` for the individual cards inside a staggered grid,
 * so a card and a standalone block travel exactly the same distance.
 */
export const revealItem = (reduce: boolean): Variants => ({
  hidden: reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: REVEAL_OFFSET },
  visible: {
    opacity: 1,
    y: 0,
    transition: reduce ? { duration: 0 } : { duration: 0.55, ease: EASE_OUT },
  },
});

/**
 * A grid whose cards arrive one after another. The container itself stays put —
 * it only owns the timing, so the block does not fade *and* its cards fade.
 */
export const revealContainer = (reduce: boolean): Variants => ({
  hidden: {},
  visible: {
    transition: reduce
      ? { duration: 0 }
      : { staggerChildren: REVEAL_STAGGER, delayChildren: 0.05 },
  },
});

/**
 * Page-to-page slide. `custom` carries the direction: +1 when moving to a later
 * tab in nav order, -1 when moving back, and 0 on first paint — where a pure
 * fade keeps the splash hand-off calm. The outgoing page travels the opposite
 * way and a shorter distance, so the pair reads as one movement rather than two.
 */
export const pageVariants = (reduce: boolean): Variants => ({
  enter: (direction: number) => ({
    opacity: 0,
    x: reduce ? 0 : direction * 48,
  }),
  center: {
    opacity: 1,
    x: 0,
    transition: reduce ? { duration: 0 } : { duration: 0.28, ease: EASE_OUT },
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: reduce ? 0 : direction * -32,
    transition: reduce ? { duration: 0 } : { duration: 0.18, ease: 'easeIn' },
  }),
});

/** Longest a page transition can take, in ms — used as a gate-release failsafe. */
export const PAGE_TRANSITION_MAX_MS = 700;

/* Hero Launch Sequence ------------------------------------------------------ */
/**
 * The hero's one-shot entrance, played once the splash curtain has lifted and
 * the page has settled — see the `RevealGate` consumer in HeroSection.
 *
 * These are deliberately *not* the `revealItem` scroll cadence. A scroll reveal
 * is one element answering the reader; this is several elements arriving in a
 * fixed order, so the children carry explicit delays rather than a
 * `staggerChildren` count, and the beats overlap on purpose:
 *
 *   0.12s  container holds — the beat of empty page after the curtain
 *   0.12s  photo wipes up out of its bottom edge, settling from a slight zoom
 *   0.28s  title line 1 rises through its mask
 *   0.37s  title line 2
 *   0.42s  globe starts growing in the right-hand column
 *   0.62s  subtitle + buttons
 *   1.52s  globe finishes — well after everything else has landed
 *
 * The globe's duration is the longest by a wide margin. It is still expanding
 * after the text has landed, and that overlap is what makes the sequence read
 * as one movement instead of a queue.
 */

/** Container. Owns only the opening beat; each child times itself off that. */
export const heroIntro = (reduce: boolean): Variants => ({
  hidden: {},
  visible: {
    transition: reduce ? { duration: 0 } : { delayChildren: 0.12 },
  },
});

/**
 * The hero photo's frame: a clip that opens from the bottom edge up.
 *
 * The `round` keeps the clip on the card radius, so the corners are already
 * right while it is still opening. Paired with `heroPhotoZoom` on the element
 * inside it.
 */
export const heroPhotoFrame = (reduce: boolean): Variants => ({
  hidden: reduce
    ? { clipPath: 'inset(0% 0% 0% 0% round 16px)' }
    : { clipPath: 'inset(100% 0% 0% 0% round 16px)' },
  visible: {
    clipPath: 'inset(0% 0% 0% 0% round 16px)',
    transition: reduce ? { duration: 0 } : { duration: 0.9, ease: EASE_OUT },
  },
});

/** The photo itself, easing back from a slight push-in as the frame opens over it. */
export const heroPhotoZoom = (reduce: boolean): Variants => ({
  hidden: reduce ? { scale: 1 } : { scale: 1.08 },
  visible: {
    scale: 1,
    transition: reduce ? { duration: 0 } : { duration: 1.2, ease: EASE_OUT },
  },
});

/**
 * One title line, sliding up out of its own `overflow-hidden` mask.
 *
 * `y: '100%'` is a percentage of the line's own height, so it starts exactly one
 * line-height below the mask's bottom edge and is therefore fully invisible at
 * every breakpoint without measuring anything. `custom` carries the line index.
 */
export const heroHeadlineLine = (reduce: boolean): Variants => ({
  hidden: reduce ? { y: '0%' } : { y: '100%' },
  visible: (index: number) => ({
    y: '0%',
    transition: reduce
      ? { duration: 0 }
      : { duration: 0.7, ease: EASE_OUT, delay: 0.16 + index * 0.09 },
  }),
});

/** The 3D globe, growing from small about its own centre. */
export const heroGlobe = (reduce: boolean): Variants => ({
  hidden: reduce ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.55 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: reduce ? { duration: 0 } : { duration: 1.1, ease: EASE_OUT, delay: 0.3 },
  },
});

/** Subtitle and action buttons — last in, once the title has settled. */
export const heroTail = (reduce: boolean): Variants => ({
  hidden: reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: reduce ? { duration: 0 } : { duration: 0.55, ease: EASE_OUT, delay: 0.5 },
  },
});

/**
 * Longest the whole sequence can take, in ms — the failsafe that guarantees the
 * hero can never be stranded invisible if `onAnimationComplete` fails to fire.
 * Must stay above the slowest child (globe: 0.12 + 0.3 + 1.1 = 1.52s).
 */
export const HERO_INTRO_MAX_MS = 1_900;

/* Region Card ---------------------------------------------------------------- */
/**
 * The region card's half of the open/close choreography. The other half — the
 * camera dolly that makes room for it — runs in EarthModel's render loop on
 * the ZOOM_* timings in src/lib/heroStage.ts. The two are timed against each
 * other, not chained:
 *
 *   open    0ms     pin click: dolly-out starts (650ms), globe turns to face
 *           300ms   card shell scales open from its top-centre point
 *           420ms   card content fades up, once the shell is nearly full size
 *   close   0ms     content and shell collapse back up into the top edge
 *           140ms   dolly-in starts (520ms) — the globe grows back down
 *                   through the space the card just vacated
 *
 * The shell's 300ms wait is what lets it unfold into space the globe is
 * already vacating, rather than appearing on top of a still-large planet.
 */

/** When the shell starts opening, measured from the pin click. */
const CARD_OPEN_DELAY = 0.3;

/** Shell. Pair with `transform-origin: 50% 0%` at the call site. */
export const regionCardShell = (reduce: boolean): Variants => ({
  hidden: reduce
    ? { opacity: 0, transition: { duration: 0.15 } }
    : {
        opacity: 0,
        scale: 0.15,
        transition: {
          scale: { duration: 0.24, ease: [0.4, 0, 1, 1] },
          // Fades out ahead of the collapse, so the content is never seen
          // squashed on the way back in.
          opacity: { duration: 0.16, ease: 'easeIn' },
        },
      },
  visible: reduce
    ? { opacity: 1, transition: { duration: 0.15 } }
    : {
        opacity: 1,
        scale: 1,
        transition: {
          scale: { duration: 0.42, ease: EASE_OUT, delay: CARD_OPEN_DELAY },
          opacity: { duration: 0.18, ease: 'easeOut', delay: CARD_OPEN_DELAY },
        },
      },
});

/**
 * Card content. `custom` is true for the content that arrives *with* the shell
 * — it waits for the shell to reach near full size — and false for a region
 * swapped in while the card is already open, which only crossfades.
 */
export const regionCardContent = (reduce: boolean): Variants => ({
  hidden: reduce ? { opacity: 0 } : { opacity: 0, y: 6 },
  visible: (withShell: boolean) => ({
    opacity: 1,
    y: 0,
    transition: reduce
      ? { duration: 0.12 }
      : { duration: 0.22, ease: EASE_OUT, delay: withShell ? CARD_OPEN_DELAY + 0.12 : 0 },
  }),
  exit: {
    opacity: 0,
    transition: { duration: reduce ? 0.08 : 0.12, ease: 'easeIn' },
  },
});
