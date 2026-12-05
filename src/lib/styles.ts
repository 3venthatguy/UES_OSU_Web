/**
 * Shared surface styles.
 *
 * Every card, button, badge and input on the site is built from the constants
 * below rather than from a class string pasted at the call site. The visual
 * language is flat: surfaces are separated by fill colour alone — no outline
 * stroke and no drop shadow. Hover and press feedback come from a background
 * shift (buttons) or a small lift (clickable cards).
 *
 * ── Two rules ──
 *
 * 1. Class names must appear here as complete literal strings. Tailwind scans
 *    this file for utilities; a name assembled at runtime
 *    (`bg-[${colour}]`) generates no CSS.
 *
 * 2. The interactive variants set `translate`, which makes the element the
 *    containing block for any `position: fixed` descendant. Apply them to leaf
 *    cards and buttons only — never to a section wrapper, PageShell, or
 *    anything that contains a modal, the navbar, or RegionCard. See
 *    docs/KNOWN_ISSUES_AND_TECH_DEBT.md.
 *
 * `translate` is also deliberately not `transform`: Framer writes inline
 * `transform` on every motion element, so a Tailwind `transform` would be
 * clobbered on anything animated. The two properties compose instead.
 */

/** Near-black used for body text and the focus ring. */
export const INK = '#1C1817';

/**
 * Card shape with no background of its own. Compose it with a background
 * utility for coloured surfaces; `CARD` is the plain white case.
 */
export const CARD_FRAME = 'rounded-2xl';

/**
 * Page-width wrapper shared by every section, the navbar and the footer.
 * 1280px on laptops; from 2xl (1536px+) it widens to 1440px so large monitors
 * are not mostly empty margin. Append layout classes after it.
 */
export const CONTAINER = 'max-w-7xl 2xl:max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8';

/**
 * The hover response: the card steps up slightly; a press settles it back.
 * Split out from the frame so a coloured card can pick up the behaviour
 * without also picking up `bg-white`.
 */
export const CARD_LIFT =
  'transition-[translate] duration-150 ease-out ' +
  'hover:-translate-y-1 active:translate-y-0 ' +
  'motion-reduce:transition-none motion-reduce:hover:translate-y-0';

/** Static card shell — flat white, no hover response. */
export const CARD = `bg-white ${CARD_FRAME}`;

/** Card shell for something clickable. */
export const CARD_INTERACTIVE = `${CARD} ${CARD_LIFT}`;

/** Clickable shell for a card that brings its own background (accent tiles). */
export const CARD_FRAME_INTERACTIVE = `${CARD_FRAME} ${CARD_LIFT}`;

/**
 * Card shell for cards Framer already animates (officer cards). Framer owns the
 * movement via `whileHover`, so this is just the plain card — a CSS translate
 * on top of a Framer `y` would double the lift.
 */
export const CARD_MOTION = CARD;

export const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1817]';

/**
 * Button interaction: background-colour transition, a 1px press-in, focus
 * ring. No shape, colour or size of its own, so the shaped constants below can
 * each pick their own radius without competing with it.
 */
export const BTN_EXTRUDE =
  'transition-[translate,background-color] duration-150 ease-out active:translate-y-px ' +
  `motion-reduce:transition-none motion-reduce:active:translate-y-0 ${FOCUS}`;

/**
 * Button shape. Pair with exactly one colour variant and one size.
 *
 * ── Composition rule ──
 * Each property has one owner: shape here, colour in the variant, padding and
 * font-size in the size. Never re-set a property one of them already sets — two
 * utilities of the same family resolve by stylesheet order, not by their order
 * in the class attribute, so the override can silently lose. A one-off that
 * needs different padding takes `BTN_BASE` plus its own padding and font-size
 * utilities instead of a size constant.
 */
export const BTN_BASE =
  `inline-flex items-center justify-center gap-2 rounded-xl font-bold ${BTN_EXTRUDE}`;

export const BTN_PRIMARY = `${BTN_BASE} bg-[#B03A40] text-white hover:bg-[#8e202b]`;
export const BTN_ACCENT = `${BTN_BASE} bg-[#F07B41] text-white hover:bg-[#E06C38]`;
/** Neutral sits on both cream sections and white cards, so it takes a sand fill that reads on either. */
export const BTN_NEUTRAL = `${BTN_BASE} bg-[#F3E9DC] text-[#1C1817] hover:bg-[#EADBCE]`;

/** Sizes: padding and font-size. Exactly one per button. */
export const BTN_LG = 'px-7 py-3.5 text-base';
export const BTN_MD = 'px-5 py-2.5 text-sm';
/** On touch screens BTN_SM gets taller padding so it clears a ~40px tap target. */
export const BTN_SM = 'px-4 py-2 pointer-coarse:py-2.5 text-xs';

/** Icon-only button — self-contained so its radius does not fight `BTN_BASE`. */
export const BTN_ICON =
  `inline-flex items-center justify-center rounded-full bg-[#F3E9DC] p-2 pointer-coarse:p-2.5 text-[#524B47] hover:bg-[#EADBCE] ${BTN_EXTRUDE}`;

/**
 * Badge / metadata pill. Flat fill only. Carries no colour: every call site
 * names its own `bg-*` and `text-*`.
 */
export const PILL =
  'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full ' +
  'text-[10px] font-bold uppercase tracking-wider';

/**
 * Field frame. Pair with one size, as with buttons. No stroke, so the field is
 * marked out by a cream fill against the white/near-white card behind it.
 */
export const INPUT =
  'w-full rounded-xl bg-[#FDF8F1] text-[#1C1817] ' +
  `placeholder:text-[#605753] focus:outline-none ${FOCUS}`;

// 16px text below sm: iOS Safari zooms the page into any field under 16px on focus.
export const INPUT_MD = 'px-3.5 py-2.5 text-base sm:text-sm';
export const INPUT_SM = 'px-3.5 py-2 text-base sm:text-xs';

/** Modal surface — flat; the dimmed backdrop does the separating. */
export const MODAL = 'bg-[#FFFDF9] rounded-2xl';

/** Dark surfaces (the footer): a lifted near-black fill, no stroke. */
export const CARD_ON_DARK = 'bg-[#25201E] rounded-2xl';

export const BTN_ON_DARK =
  'inline-flex items-center justify-center gap-2 rounded-xl font-bold ' +
  'transition-[translate,background-color] duration-150 ease-out active:translate-y-px ' +
  'motion-reduce:transition-none motion-reduce:active:translate-y-0 ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFDF9]';

export const INPUT_ON_DARK =
  'w-full rounded-xl bg-[#1C1817] text-white ' +
  'placeholder:text-[#8A817D] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F07B41]';
