import React from 'react';

/**
 * The UES mark's three rising bars, each its own component.
 *
 * Each bar sits in an overflow-hidden slot the size of the finished bar, so it
 * slides up out of its own baseline rather than floating in from below. The
 * `ues-bar-rise` keyframe lives in index.html alongside the rest of the splash
 * CSS.
 */

/** How long one bar takes to rise. */
export const BAR_RISE_MS = 800;
/** Delay between one bar starting and the next. */
export const BAR_STAGGER_MS = 600;
/** Full sequence: the last bar starts at 2 × stagger and takes one rise. */
export const BAR_SEQUENCE_MS = BAR_RISE_MS + 2 * BAR_STAGGER_MS;

const BAR_WIDTH = 24;
const BAR_COLOR = '#FDF8F1';

interface LogoBarProps {
  /** Finished height in px. */
  height: number;
  /** When this bar starts rising, from mount. */
  delayMs: number;
  /** Opacity of the cream fill, 0–1. */
  shade: number;
  /** False renders the bar static (reduced motion). */
  animate: boolean;
}

const LogoBar: React.FC<LogoBarProps> = ({ height, delayMs, shade, animate }) => (
  <div className="overflow-hidden" style={{ width: BAR_WIDTH, height }}>
    <div
      className={`h-full w-full ${animate ? 'ues-bar-rise' : ''}`}
      style={{
        backgroundColor: BAR_COLOR,
        // Static bars take the shade directly; animated ones get it from the
        // keyframe's end state, which reads this variable.
        opacity: animate ? undefined : shade,
        ['--ues-bar-shade' as string]: shade,
        animationDuration: animate ? `${BAR_RISE_MS}ms` : undefined,
        animationDelay: animate ? `${delayMs}ms` : undefined,
      }}
    />
  </div>
);

/** Short left bar — rises first. */
export const LogoBarShort: React.FC<{ animate: boolean }> = ({ animate }) => (
  <LogoBar height={32} delayMs={0} shade={0.7} animate={animate} />
);

/** Middle bar — rises second. */
export const LogoBarMid: React.FC<{ animate: boolean }> = ({ animate }) => (
  <LogoBar height={52} delayMs={BAR_STAGGER_MS} shade={0.85} animate={animate} />
);

/** Tall right bar — rises last. */
export const LogoBarTall: React.FC<{ animate: boolean }> = ({ animate }) => (
  <LogoBar height={72} delayMs={BAR_STAGGER_MS * 2} shade={1} animate={animate} />
);

interface LogoBarsProps {
  /** False shows all three bars immediately (reduced motion). */
  animate?: boolean;
}

export const LogoBars: React.FC<LogoBarsProps> = ({ animate = true }) => (
  <div className="flex items-end gap-2" aria-hidden="true">
    <LogoBarShort animate={animate} />
    <LogoBarMid animate={animate} />
    <LogoBarTall animate={animate} />
  </div>
);
