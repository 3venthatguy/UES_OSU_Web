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
 * 10rem is what sits above and below the row inside the first screen: the
 * unscrolled navbar (~5.4rem, slightly taller than `pt-20` on <main>), the
 * section's 3.5rem top padding, and about 1rem of air under the buttons.
 *
 * The 540px floor is low enough that a 1366×700 laptop still shows the
 * buttons; on a screen that short the region card gives up height instead
 * (see CARD_SLOT_CLASS). The ceiling stops a tall monitor stretching the photo
 * into a near-square crop: 780px on laptops, 860px from 2xl, where the wider
 * container gives the globe room to grow.
 *
 * Below lg the columns stack and the row is as tall as its content.
 */
export const HERO_ROW_CLASS =
  'lg:h-[clamp(540px,calc(100svh-10rem),780px)] 2xl:h-[clamp(540px,calc(100svh-10rem),860px)]';

/**
 * Stage height. Fixed while stacked; from lg it fills the hero row, which
 * tracks the viewport (HERO_ROW_CLASS). EarthModel re-frames on any size
 * change, so the zoomed globe always fits the zone above the card.
 */
export const STAGE_CLASS = 'h-[520px] sm:h-[600px] lg:h-full';

/**
 * The region card's box — one fixed size for every region, per breakpoint.
 * Sized for the longest region (East Asia & Pacific). Phones get a shorter card
 * that scrolls internally rather than a globe squeezed to a thumbnail.
 *
 * From lg the stage height follows the viewport, so the card is 470px or the
 * stage minus 150px, whichever is smaller: a short laptop screen keeps ~150px
 * of globe above the card and the card scrolls internally.
 */
export const CARD_SLOT_CLASS =
  'absolute inset-x-0 bottom-0 h-[340px] sm:h-[400px] lg:h-[min(470px,calc(100%-150px))]';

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
