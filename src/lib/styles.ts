/**
 * Shared surface styles.
 *
 * Every card, button, badge and input on the site is built from the constants
 * below rather than from a class string pasted at the call site. The visual
 * language is a black outline plus a hard offset shadow — the "extrusion" — that
 * grows up-left on hover and collapses under a press.
 *
 * ── Two rules ──
 *
 * 1. Class names must appear here as complete literal strings. Tailwind scans
 *    this file for utilities; a name assembled at runtime
 *    (`shadow-[${n}px_${n}px_0_0_#1C1817]`) generates no CSS.
 *
 * 2. The interactive variants set `translate`, which makes the element the
 *    containing block for any `position: fixed` descendant. Apply them to leaf
 *    cards and buttons only — never to a section wrapper, PageShell, or
 *    anything that contains a modal, the navbar, or RegionSheet. See
 *    docs/KNOWN_ISSUES_AND_TECH_DEBT.md.
 *
 * `translate` is also deliberately not `transform`: Framer writes inline
 * `transform` on every motion element, so a Tailwind `transform` would be
 * clobbered on anything animated. The two properties compose instead.
 */

/** Outline and shadow colour. The same near-black already used for body text. */
export const INK = '#1C1817';

/**
 * The outline + extrusion, with no background of its own. Compose it with a
 * background utility for coloured surfaces; `CARD` is the plain white case.
 */
export const CARD_FRAME =
  'border-2 border-[#1C1817] rounded-2xl shadow-[4px_4px_0_0_#1C1817]';

/**
 * The hover response: the extrusion deepens and the element steps up-left; a
 * press collapses it. Split out from the frame so a coloured card can pick up
 * the behaviour without also picking up `bg-white`.
 */
export const CARD_LIFT =
  'transition-[box-shadow,translate] duration-150 ease-out ' +
  'hover:shadow-[8px_8px_0_0_#1C1817] hover:-translate-x-0.5 hover:-translate-y-0.5 ' +
  'active:shadow-[2px_2px_0_0_#1C1817] active:translate-x-0.5 active:translate-y-0.5 ' +
  'motion-reduce:transition-none motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0';

/** Static card shell — outlined, extruded, no hover response. */
export const CARD = `bg-white ${CARD_FRAME}`;

/** Card shell for something clickable. */
export const CARD_INTERACTIVE = `${CARD} ${CARD_LIFT}`;

/** Clickable shell for a card that brings its own background (accent tiles). */
export const CARD_FRAME_INTERACTIVE = `${CARD_FRAME} ${CARD_LIFT}`;

/**
 * Card shell for cards Framer already animates (officer cards). Framer owns the
 * movement via `whileHover`, so this contributes the extrusion and nothing else —
 * a CSS translate on top of a Framer `y` would double the lift.
 */
export const CARD_MOTION =
  `${CARD} transition-[box-shadow] duration-150 ease-out hover:shadow-[8px_8px_0_0_#1C1817]`;

export const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1817]';

/**
 * The button extrusion: shadow, hover ramp, press collapse, focus ring. No
 * shape, colour or size of its own, so the shaped constants below can each pick
 * their own radius without competing with it.
 */
export const BTN_EXTRUDE =
  'shadow-[3px_3px_0_0_#1C1817] transition-[box-shadow,translate,background-color] duration-150 ease-out ' +
  'hover:shadow-[5px_5px_0_0_#1C1817] hover:-translate-x-0.5 hover:-translate-y-0.5 ' +
  'active:shadow-[1px_1px_0_0_#1C1817] active:translate-x-0.5 active:translate-y-0.5 ' +
  `motion-reduce:transition-none motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0 ${FOCUS}`;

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
  `inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[#1C1817] font-bold ${BTN_EXTRUDE}`;

export const BTN_PRIMARY = `${BTN_BASE} bg-[#B03A40] text-white hover:bg-[#8e202b]`;
export const BTN_ACCENT = `${BTN_BASE} bg-[#F07B41] text-white hover:bg-[#E06C38]`;
export const BTN_NEUTRAL = `${BTN_BASE} bg-white text-[#1C1817] hover:bg-[#FDF8F1]`;

/** Sizes: padding and font-size. Exactly one per button. */
export const BTN_LG = 'px-7 py-3.5 text-base';
export const BTN_MD = 'px-5 py-2.5 text-sm';
export const BTN_SM = 'px-4 py-2 text-xs';

/** Icon-only button — self-contained so its radius does not fight `BTN_BASE`. */
export const BTN_ICON =
  `inline-flex items-center justify-center rounded-full border-2 border-[#1C1817] bg-white p-2 text-[#524B47] hover:bg-[#FDF8F1] ${BTN_EXTRUDE}`;

/**
 * Badge / metadata pill. Outlined but not extruded — a dozen extrusions per page
 * is noise. Carries no colour: every call site names its own `bg-*` and `text-*`.
 */
export const PILL =
  'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border-2 border-[#1C1817] ' +
  'text-[10px] font-bold uppercase tracking-wider';

/** Field frame. Pair with one size, as with buttons. */
export const INPUT =
  'w-full rounded-xl border-2 border-[#1C1817] bg-white text-[#1C1817] ' +
  `placeholder:text-[#605753] focus:outline-none ${FOCUS}`;

export const INPUT_MD = 'px-3.5 py-2.5 text-sm';
export const INPUT_SM = 'px-3.5 py-2 text-xs';

/** Modal surface — a deeper static extrusion, no hover. */
export const MODAL =
  'bg-[#FFFDF9] border-2 border-[#1C1817] rounded-2xl shadow-[8px_8px_0_0_#1C1817]';

/**
 * Dark surfaces (the footer). A black extrusion is invisible against #1C1817,
 * so cards there take a cream outline with no shadow, and their buttons carry
 * the extrusion in cream instead.
 */
export const CARD_ON_DARK = 'bg-[#25201E] border-2 border-[#FFFDF9] rounded-2xl';

export const BTN_ON_DARK =
  'inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[#FFFDF9] font-bold ' +
  'shadow-[3px_3px_0_0_#FFFDF9] transition-[box-shadow,translate,background-color] duration-150 ease-out ' +
  'hover:shadow-[5px_5px_0_0_#FFFDF9] hover:-translate-x-0.5 hover:-translate-y-0.5 ' +
  'active:shadow-[1px_1px_0_0_#FFFDF9] active:translate-x-0.5 active:translate-y-0.5 ' +
  'motion-reduce:transition-none motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0 ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFDF9]';

export const INPUT_ON_DARK =
  'w-full rounded-xl border-2 border-[#FFFDF9] bg-[#1C1817] text-white ' +
  'placeholder:text-[#8A817D] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F07B41]';
