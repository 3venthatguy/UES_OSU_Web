/**
 * The hero's globe stage: the fixed box in the right-hand column that holds the
 * Earth canvas and, when a region is open, the region card under it.
 *
 * Two parties have to agree on this geometry — the Tailwind classes that size
 * the stage and the card, and EarthModel's render loop, which frames the
 * camera so the shrunken globe sits exactly in the space the card leaves. The
 * loop never hard-codes the card's height: it *measures* an always-mounted,
 * invisible slot carrying `CARD_SLOT_CLASS`, so the class below is the single
 * source of truth for it.
 *
 * Class strings are complete literals so Tailwind's scanner sees them (see the
 * rule at the top of src/lib/styles.ts).
 */

/**
 * The hero's two-column row, from lg up: exactly one screen tall, so the
 * title, subtitle and buttons all sit above the fold.
 *
 * 9.5rem is what sits above and below the row inside the first screen: the
 * navbar's 5rem (`pt-20` on <main>), the section's 3.5rem top padding, and
 * 1rem of air under the buttons. The clamp keeps it sane at the extremes — the
 * 620px floor is what the fixed card (470px) plus a usable globe zone above it
 * needs; the 780px ceiling stops a tall monitor stretching the photo into a
 * near-square crop.
 *
 * Below lg the columns stack and the row is as tall as its content.
 */
export const HERO_ROW_CLASS = 'lg:h-[clamp(620px,calc(100svh-9.5rem),780px)]';

/**
 * Stage height. Fixed while stacked; from lg it fills the hero row, which
 * tracks the viewport (HERO_ROW_CLASS). EarthModel re-frames on any size
 * change, so the zoomed globe always fits the zone above the card.
 */
export const STAGE_CLASS = 'h-[600px] sm:h-[640px] lg:h-full';

/**
 * The region card's box — one fixed size for every region, per breakpoint.
 * Sized for the longest region (East Asia & Pacific). Phones get a shorter card
 * that scrolls internally rather than a globe squeezed to a thumbnail.
 */
export const CARD_SLOT_CLASS =
  'absolute inset-x-0 bottom-0 h-[380px] sm:h-[420px] lg:h-[470px]';

/** Clear space between the bottom of the shrunken globe zone and the card's top edge, in CSS px. */
export const STAGE_GAP_PX = 8;

/** How much of the freed zone's tighter dimension the shrunken globe fills. */
export const ZOOM_FILL = 0.85;

/** Camera dolly-out when a region opens, and back in when it closes. */
export const ZOOM_OUT_MS = 650;
export const ZOOM_IN_MS = 520;

/**
 * Held before the dolly-in starts, so the card has collapsed back into its
 * top edge before the globe grows down through the space it occupied.
 */
export const ZOOM_IN_DELAY_MS = 140;
