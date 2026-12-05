import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, type PanInfo, type Variants } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { SitePhoto } from '../assets/images';
import { Photo } from './Photo';
import { BTN_ICON, CARD_FRAME, FOCUS } from '../lib/styles';

/**
 * Auto-playing carousel of the club's photos.
 *
 * Photos come in as props (from the `ABOUT_PHOTOS` list in assets/images.ts),
 * so this never imports an image itself. Each slide renders through `<Photo>`,
 * so crops follow the photo's own focal point.
 *
 * Only the current slide is mounted, and the next one is preloaded once the
 * current one is up. The source files are large, so a visitor downloads the
 * photos one at a time as the carousel reaches them, not all at once.
 *
 * Auto-play pauses while the pointer is over the carousel, while anything inside
 * it has keyboard focus, while the tab is hidden, and always for reduced-motion
 * users (who also get an instant swap instead of a slide).
 */

interface PhotoCarouselProps {
  photos: readonly SitePhoto[];
  /**
   * Sizing for the photo frame. The default widens the crop as the screen
   * widens and caps the height to the viewport, so on a laptop the whole
   * carousel, dots included, fits on screen under the navbar.
   */
  className?: string;
  /** Time each slide stays up while auto-playing. */
  intervalMs?: number;
}

/** A drag past either of these counts as a swipe. */
const SWIPE_DISTANCE = 80;
const SWIPE_VELOCITY = 400;

const slideVariants = (reduce: boolean): Variants => ({
  enter: (dir: number) => (reduce ? { opacity: 1, x: 0 } : { opacity: 0, x: dir > 0 ? '30%' : '-30%' }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => (reduce ? { opacity: 0, x: 0 } : { opacity: 0, x: dir > 0 ? '-30%' : '30%' }),
});

export const PhotoCarousel: React.FC<PhotoCarouselProps> = ({
  photos,
  className = 'aspect-[4/3] sm:aspect-[16/9] lg:aspect-[21/9] max-h-[calc(100svh-12rem)]',
  intervalMs = 5000,
}) => {
  const reduce = !!useReducedMotion();
  const count = photos.length;

  // `dir` rides along with the index so the exiting slide knows which way to leave.
  const [[index, dir], setSlide] = useState<[number, number]>([0, 1]);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [tabHidden, setTabHidden] = useState(() => typeof document !== 'undefined' && document.hidden);

  const autoPlaying = count > 1 && !reduce && !hovered && !focused && !tabHidden;

  const go = useCallback(
    (step: number) => setSlide(([i]) => [(i + step + count) % count, step > 0 ? 1 : -1]),
    [count],
  );
  const goTo = (target: number) => setSlide(([i]) => [target, target >= i ? 1 : -1]);

  // Depends on `index`, so any move, manual or automatic, restarts the clock.
  useEffect(() => {
    if (!autoPlaying) return;
    const id = window.setInterval(() => go(1), intervalMs);
    return () => window.clearInterval(id);
  }, [autoPlaying, index, intervalMs, go]);

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Warm the cache for the next slide so the transition never waits on bytes.
  useEffect(() => {
    if (count < 2) return;
    const next = new Image();
    next.src = photos[(index + 1) % count].src;
  }, [index, count, photos]);

  if (count === 0) return null;

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -SWIPE_DISTANCE || info.velocity.x < -SWIPE_VELOCITY) go(1);
    else if (info.offset.x > SWIPE_DISTANCE || info.velocity.x > SWIPE_VELOCITY) go(-1);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(-1);
    }
  };

  const arrowClass = `${BTN_ICON} absolute top-1/2 -translate-y-1/2 z-10 bg-[#FFFDF9]/90 hover:bg-[#FFFDF9] text-[#1C1817]`;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Club photos"
      // Pointer events filtered to a real mouse: on touch screens a tap fires
      // an enter with no matching leave, which would pause auto-play for good.
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
      onKeyDown={onKeyDown}
      className="space-y-4"
    >
      <div className={`relative w-full overflow-hidden ${CARD_FRAME} bg-[#F3E9DC] ${className}`}>
        {/* Live only while paused, so screen readers are not interrupted every few seconds. */}
        <div aria-live={autoPlaying ? 'off' : 'polite'} aria-atomic="true">
          <AnimatePresence initial={false} custom={dir}>
            <motion.div
              key={index}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${count}`}
              custom={dir}
              variants={slideVariants(reduce)}
              initial="enter"
              animate="center"
              exit="exit"
              transition={reduce ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              drag={count > 1 ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={onDragEnd}
              className="absolute inset-0 cursor-grab active:cursor-grabbing touch-pan-y"
            >
              <Photo photo={photos[index]} className="h-full w-full" />
            </motion.div>
          </AnimatePresence>
        </div>

        {count > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className={`${arrowClass} left-3`}>
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next photo" className={`${arrowClass} right-3`}>
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="flex justify-center -my-3">
          {/* Each dot is a 40px-tall button around a small visible pill, so it is easy to tap. */}
          {photos.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show photo ${i + 1} of ${count}`}
              aria-current={i === index ? 'true' : undefined}
              className={`group ${FOCUS} flex h-10 items-center rounded-full px-1.5`}
            >
              <span
                className={`block h-2.5 rounded-full transition-all duration-300 motion-reduce:transition-none ${
                  i === index ? 'w-8 bg-[#B03A40]' : 'w-2.5 bg-[#D9C9B6] group-hover:bg-[#B9A48D]'
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
