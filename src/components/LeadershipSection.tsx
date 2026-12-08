import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Mail, Linkedin, Instagram, X, ArrowRight } from 'lucide-react';
import officersData from '../data/officers.json';
import { getProfilePhoto, getInitials } from '../lib/profilePhotos';
import { useScrollLock } from '../lib/useScrollLock';
import { Reveal } from './Reveal';
import { Officer } from '../types';
import { CONTAINER, BTN_BASE, BTN_ICON, BTN_NEUTRAL, BTN_MD, BTN_SM, CARD_MOTION, FOCUS, MODAL, PILL } from '../lib/styles';

/** Role colours cycle through the brand accents so a row of cards is not monotone. */
const ROLE_COLORS = ['text-[#B03A40]', 'text-[#F07B41]', 'text-[#842329]'];

/**
 * Officer headshot, resolved from the officer's id (see lib/profilePhotos.ts).
 *
 * `layoutId` sits on the wrapper rather than the <img> so the shared-element
 * morph between card and expanded panel behaves identically whether we have a
 * photo or are falling back to initials.
 */
const OfficerAvatar: React.FC<{
  officer: Officer;
  layoutId: string;
  className: string;
}> = ({ officer, layoutId, className }) => {
  const photo = getProfilePhoto(officer.id);

  return (
    <motion.div
      layoutId={layoutId}
      className={`${className} shrink-0 overflow-hidden bg-[#FDF8F1] flex items-center justify-center`}
    >
      {photo ? (
        <img
          src={photo}
          alt={officer.name}
          decoding="async"
          draggable={false}
          className="w-full h-full object-cover object-top"
        />
      ) : (
        <span aria-hidden="true" className="font-black text-[#B03A40]">
          {getInitials(officer.name)}
        </span>
      )}
    </motion.div>
  );
};

interface LeadershipSectionProps {
  onNavigate: (id: string) => void;
}

export const LeadershipSection: React.FC<LeadershipSectionProps> = ({ onNavigate }) => {
  const [activeOfficer, setActiveOfficer] = useState<Officer | null>(null);
  const reduceMotion = useReducedMotion();

  // Card that opened the panel, so focus can return to it on close
  const triggerRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const openOfficer = (officer: Officer, trigger: HTMLElement) => {
    triggerRef.current = trigger;
    setActiveOfficer(officer);
  };

  const closeOfficer = useCallback(() => {
    setActiveOfficer(null);
    triggerRef.current?.focus();
  }, []);

  useScrollLock(!!activeOfficer);

  // Escape to close, and move focus into the panel when it opens
  useEffect(() => {
    if (!activeOfficer) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeOfficer();
    };
    window.addEventListener('keydown', onKeyDown);
    closeButtonRef.current?.focus();

    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeOfficer, closeOfficer]);

  return (
    <section id="leadership" className="pt-12 sm:pt-16 pb-20 bg-[#FDF8F1]">
      <div className={`${CONTAINER} space-y-12`}>

        {/* Page Header */}
        <Reveal className="text-center max-w-3xl mx-auto space-y-4">
          <span className={`${PILL} tracking-widest bg-white text-[#B03A40]`}>
            Leadership
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2D0A0C] tracking-tight">
            Meet the Executive Board
          </h2>
          <p className="text-base sm:text-lg text-[#524B47] leading-relaxed">
            The students who run UES this year. Select an officer to read their background and get in touch.
          </p>
        </Reveal>

        {/*
          The officer cards carry `layoutId` for the card→panel morph. Animating a
          transform on them or on their parent makes Framer's layout projection
          drift, so this grid reveals as one block instead of per-card.

          Flex-wrap rather than CSS grid so a short last row (7 officers → 4 + 3)
          centres itself. Two per row on phones and from sm, four from lg, five
          from 2xl. Card widths subtract the gaps in their row: gap-4 (1rem) on
          phones, gap-6 (1.5rem) from sm, so four per row loses 3 × 1.5rem and
          five per row loses 4 × 1.5rem.
        */}
        <Reveal className="flex flex-wrap justify-center gap-4 sm:gap-6">
          {officersData.members.map((officer, idx) => (
            <motion.div
              key={officer.id}
              layoutId={`officer-card-${officer.id}`}
              role="button"
              tabIndex={0}
              aria-haspopup="dialog"
              aria-label={`${officer.name}, ${officer.title}`}
              onClick={(e) => openOfficer(officer as Officer, e.currentTarget as HTMLElement)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openOfficer(officer as Officer, e.currentTarget as HTMLElement);
                }
              }}
              animate={{ opacity: activeOfficer?.id === officer.id ? 0 : 1 }}
              whileHover={reduceMotion ? undefined : { y: -6, scale: 1.02 }}
              whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 30 }}
              className={`group ${CARD_MOTION} ${FOCUS} w-[calc((100%-1rem)/2)] sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-4.5rem)/4)] 2xl:w-[calc((100%-6rem)/5)] p-3 sm:p-4 cursor-pointer flex flex-col gap-2 sm:gap-3`}
            >
              <h4 className="text-sm sm:text-lg font-bold text-[#2D0A0C] text-center group-hover:text-[#B03A40] transition-colors">
                {officer.name}
              </h4>

              <OfficerAvatar
                officer={officer as Officer}
                layoutId={`officer-photo-${officer.id}`}
                className="w-full aspect-[4/5] rounded-xl text-3xl"
              />

              <p className={`text-[11px] sm:text-xs font-semibold text-center sm:text-right ${ROLE_COLORS[idx % ROLE_COLORS.length]}`}>
                {officer.title}
              </p>
            </motion.div>
          ))}
        </Reveal>

        {/* Hand-off to the alumni page */}
        <Reveal className="flex justify-center">
          <button
            type="button"
            onClick={() => onNavigate('alumni')}
            className={`group ${BTN_NEUTRAL} ${BTN_MD}`}
          >
            <span>See past officers in the Alumni Network</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </Reveal>
      </div>

      {/* Officer Bio Panel - expands from the clicked card to screen center */}
      <AnimatePresence>
        {activeOfficer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              onClick={closeOfficer}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />

            <motion.div
              layoutId={`officer-card-${activeOfficer.id}`}
              role="dialog"
              aria-modal="true"
              aria-labelledby="officer-dialog-name"
              onClick={(e) => e.stopPropagation()}
              transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 300, damping: 32 }}
              data-lenis-prevent
              className={`relative ${MODAL} p-6 sm:p-8 max-w-lg w-full max-h-[85dvh] overflow-y-auto space-y-6`}
            >
              <button
                ref={closeButtonRef}
                onClick={closeOfficer}
                aria-label="Close officer profile"
                className={`absolute top-4 right-4 ${BTN_ICON}`}
              >
                <X className="w-4 h-4" />
              </button>

              {/* pr-10 keeps a long name or committee clear of the close button. */}
              <div className="flex items-center gap-4 sm:gap-5 pr-10">
                <OfficerAvatar
                  officer={activeOfficer}
                  layoutId={`officer-photo-${activeOfficer.id}`}
                  className="w-20 h-20 rounded-2xl text-lg"
                />
                <div>
                  <span className={`${PILL} bg-[#B03A40] text-[#FFFDF9]`}>
                    {activeOfficer.committee}
                  </span>
                  <h3 id="officer-dialog-name" className="text-xl font-bold text-[#2D0A0C] mt-1">
                    {activeOfficer.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#B03A40]">
                    {activeOfficer.title}
                  </p>
                  {activeOfficer.year && (
                    <p className="text-xs text-[#605753]">
                      {activeOfficer.year}
                    </p>
                  )}
                </div>
              </div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.2, delay: reduceMotion ? 0 : 0.12 }}
                className="space-y-6"
              >
                {(activeOfficer.majors.length > 0 || activeOfficer.minors.length > 0) && (
                  <div className="space-y-1">
                    {activeOfficer.majors.length > 0 && (
                      <p className="text-xs sm:text-sm text-[#524B47]">
                        <span className="font-bold text-[#2D0A0C]">Majors:</span>{' '}
                        {activeOfficer.majors.join(', ')}
                      </p>
                    )}
                    {activeOfficer.minors.length > 0 && (
                      <p className="text-xs sm:text-sm text-[#524B47]">
                        <span className="font-bold text-[#2D0A0C]">Minors:</span>{' '}
                        {activeOfficer.minors.join(', ')}
                      </p>
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-[#2D0A0C] uppercase tracking-wider">
                    Biography & Experience
                  </h4>
                  <p className="text-xs sm:text-sm text-[#524B47] leading-relaxed">
                    {activeOfficer.bio}
                  </p>
                </div>

                {(activeOfficer.email || activeOfficer.linkedin || activeOfficer.instagram) && (
                  <div className="pt-4 border-t-2 border-[#1C1817] flex flex-wrap items-center gap-3">
                    {activeOfficer.email && (
                      <a
                        href={`mailto:${activeOfficer.email}`}
                        className={`${BTN_NEUTRAL} ${BTN_SM}`}
                      >
                        <Mail className="w-4 h-4 text-[#B03A40]" />
                        <span>Contact Officer</span>
                      </a>
                    )}
                    {activeOfficer.linkedin && (
                      <a
                        href={activeOfficer.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        className={`${BTN_BASE} ${BTN_SM} bg-[#0B66C2] text-white`}
                      >
                        <Linkedin className="w-4 h-4" />
                        <span>LinkedIn</span>
                      </a>
                    )}
                    {activeOfficer.instagram && (
                      <a
                        href={activeOfficer.instagram}
                        target="_blank"
                        rel="noreferrer"
                        className={`${BTN_BASE} ${BTN_SM} bg-[#E1306C] text-white`}
                      >
                        <Instagram className="w-4 h-4" />
                        <span>Instagram</span>
                      </a>
                    )}
                  </div>
                )}
              </motion.div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};
