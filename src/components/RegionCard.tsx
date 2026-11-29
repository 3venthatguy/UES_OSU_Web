import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ExternalLink, X } from 'lucide-react';
import type { EconomicRegion, EconomicRegionsFile } from '../types';
import { regionCardContent, regionCardShell } from '../lib/motion';
import { BTN_ICON } from '../lib/styles';
import { CARD_SLOT_CLASS } from '../lib/heroStage';

/**
 * The region details that open under the hero Earth when a pin is clicked.
 *
 * One card, one fixed size, at every breakpoint. It fills the bottom of the
 * globe stage (`CARD_SLOT_CLASS`), and EarthModel dollies its camera out so
 * the shrunken globe sits in the space left above it — the two halves of one
 * movement. Timings for both live in src/lib/motion.ts and src/lib/heroStage.ts.
 *
 * The shell and the content are separate on purpose:
 *
 *  - The **shell** is keyed on nothing but "is a region open". It scales open
 *    from its top-centre point — out of the globe above it — and collapses
 *    back into that point on close. It does *not* replay when the visitor
 *    picks a different pin while it is open: it is a fixed size, so there is
 *    nothing for it to resize to.
 *  - The **content** is keyed on the region, so a swap crossfades the text
 *    inside a shell that stays put.
 *
 * Positioned `absolute` inside EarthModel's wrapper, never `fixed`. Framer
 * leaves `transform: translate(0px)` on settled elements, and any non-`none`
 * transform makes that element the containing block for fixed descendants;
 * staying absolute means never meeting the problem.
 *
 * Deliberately not a modal: no scroll lock, no backdrop, no focus trap. The
 * page behind it stays live, because reading a region card is not a task you
 * have to finish before doing anything else.
 */

interface RegionCardProps {
  /** null closes the card. */
  region: EconomicRegion | null;
  meta: EconomicRegionsFile['meta'];
  onClose: () => void;
}

interface RegionContentProps {
  region: EconomicRegion;
  meta: EconomicRegionsFile['meta'];
  onClose: () => void;
}

const EYEBROW_CLASS = 'text-[10px] uppercase tracking-widest font-bold text-[#F07B41]';
const TITLE_ID = 'region-card-title';

/**
 * Everything about one region, laid out to fit the fixed card without
 * scrolling from lg up — the longest region (East Asia & Pacific) is the
 * sizing case. On a phone the card is shorter and scrolls internally.
 *
 * The indicators are a two-column spec sheet rather than tiles: seven figures
 * as tiles need three rows of ~66px, as label/value rows they need four of
 * ~28px, and that difference is what lets the whole region fit in one card.
 */
const RegionContent: React.FC<RegionContentProps> = ({ region, meta, onClose }) => (
  <div className="px-5 sm:px-6 pt-4 pb-4 space-y-3">
    {/* Header */}
    <div className="relative pr-10">
      <span className={EYEBROW_CLASS}>Regional Economy</span>
      <h3 id={TITLE_ID} className="text-xl sm:text-2xl font-black text-[#2D0A0C] leading-tight">
        {region.name}
      </h3>
      <button
        onClick={onClose}
        aria-label="Close region details"
        className={`absolute -top-1 -right-1 ${BTN_ICON}`}
      >
        <X className="w-5 h-5" />
      </button>
    </div>

    <p className="text-xs text-[#524B47] leading-relaxed">{region.blurb}</p>

    {/* Headline Indicators */}
    {region.indicators.length > 0 ? (
      <dl className="grid grid-cols-2 gap-x-4 rounded-xl bg-[#FDF8F1] px-3.5 py-1">
        {region.indicators.map((indicator) => (
          <div
            key={indicator.label}
            className="flex items-baseline justify-between gap-2 py-1 border-b border-[#EADBCE] last:border-b-0 [&:nth-last-child(2):nth-child(odd)]:border-b-0"
          >
            <dt className="text-[10px] font-semibold text-[#605753] uppercase tracking-wider leading-tight">
              {indicator.label}
            </dt>
            <dd className="text-sm font-black text-[#B03A40] tabular-nums whitespace-nowrap">
              {indicator.value}
            </dd>
          </div>
        ))}
      </dl>
    ) : (
      <div className="rounded-xl bg-[#FDF8F1] px-4 py-3 text-xs text-[#605753]">
        No economic data is reported for this region.
      </div>
    )}

    {/* Largest Economies + provenance, side by side */}
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-3 pt-2.5 border-t-2 border-[#1C1817]">
      {region.economies.length > 0 && (
        <div className="space-y-1">
          <span className={`${EYEBROW_CLASS} block`}>Largest Economies</span>
          <ul className="space-y-0.5">
            {region.economies.map((economy) => (
              <li key={economy.name} className="flex items-baseline justify-between gap-3 text-xs">
                <span className="font-semibold text-[#1C1817]">{economy.name}</span>
                <span className="font-bold text-[#B03A40] tabular-nums">{economy.gdp}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Provenance. Not decoration: it is what separates these figures from
          the invented ones this hero used to show. */}
      <div className="space-y-1">
        <span className={`${EYEBROW_CLASS} block`}>Source</span>
        <a
          href={meta.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#B03A40] hover:underline"
        >
          <span>{meta.source}</span>
          <ExternalLink className="w-3 h-3 shrink-0" />
        </a>
        <p className="text-[10px] text-[#605753] leading-snug">
          {meta.vintage} · {meta.units}
        </p>
      </div>
    </div>
  </div>
);

/** Mounted for as long as any region is open; outlives region swaps. */
const RegionCardShell: React.FC<RegionContentProps> = ({ region, meta, onClose }) => {
  const reduce = useReducedMotion() ?? false;

  // Only the content that arrives together with the shell waits for it to
  // open. Once the visitor has swapped regions, every later content enters on
  // its own short crossfade.
  const openedWith = useRef(region.id);
  const swapped = useRef(false);
  if (region.id !== openedWith.current) swapped.current = true;
  const withShell = !swapped.current;

  return (
    <motion.section
      role="dialog"
      aria-modal="false"
      aria-labelledby={TITLE_ID}
      className={`${CARD_SLOT_CLASS} z-20 overflow-y-auto overscroll-contain select-text bg-[#FFFDF9] rounded-2xl`}
      style={{ transformOrigin: '50% 0%' }}
      variants={regionCardShell(reduce)}
      initial="hidden"
      animate="visible"
      exit="hidden"
      data-lenis-prevent
    >
      <AnimatePresence mode="wait" initial={true}>
        <motion.div
          key={region.id}
          custom={withShell}
          variants={regionCardContent(reduce)}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          <RegionContent region={region} meta={meta} onClose={onClose} />
        </motion.div>
      </AnimatePresence>
    </motion.section>
  );
};

export const RegionCard: React.FC<RegionCardProps> = ({ region, meta, onClose }) => {
  useEffect(() => {
    if (!region) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [region, onClose]);

  return (
    <AnimatePresence>
      {region && <RegionCardShell key="region-card" region={region} meta={meta} onClose={onClose} />}
    </AnimatePresence>
  );
};
