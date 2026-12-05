import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { BookOpen, Trophy, TrendingUp, FileText, Mail, Linkedin, Instagram, Award, Users, X, ChevronDown, History } from 'lucide-react';
import generalData from '../data/general.json';
import officersData from '../data/officers.json';
import { getProfilePhoto, getInitials } from '../lib/profilePhotos';
import { useScrollLock } from '../lib/useScrollLock';
import { ABOUT_PHOTOS } from '../assets/images';
import { Reveal, RevealItem } from './Reveal';
import { PhotoCarousel } from './PhotoCarousel';
import { Officer, PastOfficer } from '../types';
import { CONTAINER, BTN_BASE, BTN_ICON, BTN_NEUTRAL, BTN_SM, CARD, CARD_MOTION, FOCUS, MODAL, PILL } from '../lib/styles';

/** Role colours cycle through the brand accents so a row of cards is not monotone. */
const ROLE_COLORS = ['text-[#B03A40]', 'text-[#F07B41]', 'text-[#842329]'];

/**
 * Former executive members. Cast because an empty JSON array infers as `never[]`.
 * An empty list hides the whole dropdown.
 */
const PREVIOUS_OFFICERS = officersData.previous as PastOfficer[];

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
        <img src={photo} alt={officer.name} className="w-full h-full object-cover object-top" />
      ) : (
        <span aria-hidden="true" className="font-black text-[#B03A40]">
          {getInitials(officer.name)}
        </span>
      )}
    </motion.div>
  );
};

export const AboutSection: React.FC = () => {
  const [activeOfficer, setActiveOfficer] = useState<Officer | null>(null);
  const [showPrevious, setShowPrevious] = useState(false);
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

  const pillarIcons: Record<string, React.ReactNode> = {
    BookOpen: <BookOpen className="w-6 h-6 text-[#B03A40]" />,
    Trophy: <Trophy className="w-6 h-6 text-[#F07B41]" />,
    TrendingUp: <TrendingUp className="w-6 h-6 text-[#B03A40]" />,
    FileText: <FileText className="w-6 h-6 text-[#842329]" />,
  };

  return (
    <section id="about" className="pt-12 sm:pt-16 pb-20 bg-[#FDF8F1]">
      <div className={`${CONTAINER} space-y-16`}>
        
        {/* Mission & Vision Header */}
        <Reveal className="text-center max-w-3xl mx-auto space-y-4">
          <span className={`${PILL} tracking-widest bg-white text-[#B03A40]`}>
            About The Society
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2D0A0C] tracking-tight">
            Bridging Theory, Data, & Real-World Economics
          </h2>
          <p className="text-base sm:text-lg text-[#524B47] leading-relaxed">
            {generalData.mission_statement}
          </p>
        </Reveal>

        {/* Club photo carousel - photos registered in assets/images.ts (ABOUT_PHOTOS) */}
        <Reveal>
          <PhotoCarousel photos={ABOUT_PHOTOS} />
        </Reveal>

        {/* Vision Statement Callout Banner - Bento Styled */}
        <Reveal className="bg-gradient-to-r from-[#B03A40] to-[#842329] rounded-2xl p-8 sm:p-12 text-white relative overflow-hidden">
          <div className="relative z-10 max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[10px] font-bold tracking-widest uppercase text-[#FFD3B5]">
              <Award className="w-4 h-4 text-[#F07B41]" /> Strategic Vision
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold leading-snug">
              "{generalData.vision_statement}"
            </h3>
          </div>
        </Reveal>

        {/* 4 Core Organizational Pillars - Bento Grid Layout */}
        <div className="space-y-8">
          <Reveal className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-2">
            <div>
              <span className="text-[10px] uppercase tracking-widest font-bold text-[#F07B41]">Our Foundation</span>
              <h3 className="text-2xl sm:text-3xl font-black text-[#2D0A0C]">
                Core Academic & Professional Pillars
              </h3>
            </div>
            <p className="text-xs text-[#605753] max-w-sm">
              Four structured development tracks for undergraduate success across economics, research, and corporate roles.
            </p>
          </Reveal>

          <Reveal stagger className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {generalData.pillars.map((pillar, idx) => {
              // Asymmetric Bento Grid spanning logic
              const isWide = idx === 0 || idx === 3;
              const spanClass = isWide ? 'md:col-span-7' : 'md:col-span-5';

              return (
                <RevealItem
                  key={pillar.id}
                  className={`${spanClass} ${CARD} p-6 sm:p-8 flex flex-col justify-between space-y-6`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-2xl bg-[#FDF8F1] flex items-center justify-center">
                        {pillarIcons[pillar.icon]}
                      </div>
                      <span className="text-[10px] uppercase font-bold text-[#F07B41] tracking-widest">Pillar 0{idx + 1}</span>
                    </div>

                    <h4 className="text-xl font-bold text-[#2D0A0C]">
                      {pillar.title}
                    </h4>

                    <p className="text-xs sm:text-sm text-[#524B47] leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </RevealItem>
              );
            })}
          </Reveal>
        </div>

        {/* History Timeline - Bento Container */}
        <Reveal className={`${CARD} p-8 sm:p-10 space-y-6`}>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#FDF8F1] text-[#B03A40]">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#F07B41]">Historical Track Record</span>
              <h3 className="text-xl font-bold text-[#2D0A0C]">Society Milestones</h3>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6 border-t-2 border-[#1C1817]">
            {generalData.history.map((hist, i) => (
              <div key={i} className="bg-[#FDF8F1] rounded-xl p-4 space-y-2">
                <span className="text-2xl font-black text-[#B03A40]">
                  {hist.year}
                </span>
                <p className="text-xs text-[#524B47] leading-relaxed font-medium">
                  {hist.event}
                </p>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Executive Board & Officer Directory */}
        <div className="space-y-8 pt-6">
          <Reveal>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#F07B41]">Leadership Directory</span>
            <h3 className="text-2xl sm:text-3xl font-black text-[#2D0A0C] mt-1">
              Meet Executive Board & Officers
            </h3>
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

          {/* Previous Executive Members - collapsible, styled like the FAQ accordions */}
          {PREVIOUS_OFFICERS.length > 0 && (
            <Reveal className={`${CARD} overflow-hidden max-w-4xl mx-auto`}>
              <button
                type="button"
                onClick={() => setShowPrevious((open) => !open)}
                aria-expanded={showPrevious}
                aria-controls="previous-officers"
                className={`${FOCUS} w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm text-[#2D0A0C] hover:text-[#B03A40] transition-colors`}
              >
                <span className="flex items-center gap-2">
                  <History className="w-4 h-4 text-[#F07B41] shrink-0" />
                  Previous Executive Members
                  <span className={`${PILL} bg-[#FDF8F1] text-[#B03A40]`}>
                    {PREVIOUS_OFFICERS.length}
                  </span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${showPrevious ? 'rotate-180' : ''}`}
                />
              </button>

              <AnimatePresence initial={false}>
                {showPrevious && (
                  <motion.div
                    id="previous-officers"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.25, ease: 'easeOut' }}
                    className="overflow-hidden"
                  >
                    <ul className="border-t-2 border-[#1C1817] px-6 py-2 grid grid-cols-1 sm:grid-cols-2 sm:gap-x-8">
                      {PREVIOUS_OFFICERS.map((member) => (
                        <li
                          key={`${member.name}-${member.years}`}
                          className="flex items-center justify-between gap-4 py-3 border-t border-[#F3E9DC] first:border-t-0 sm:[&:nth-child(2)]:border-t-0"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#2D0A0C] truncate">{member.name}</p>
                            {member.years && (
                              <p className="text-xs text-[#605753]">{member.years}</p>
                            )}
                          </div>
                          {member.linkedin && (
                            <a
                              href={member.linkedin}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`${member.name} on LinkedIn`}
                              className={`${FOCUS} shrink-0 w-8 h-8 pointer-coarse:w-10 pointer-coarse:h-10 rounded-lg bg-[#0B66C2] text-white flex items-center justify-center hover:bg-[#0A58A8] transition-colors`}
                            >
                              <Linkedin className="w-4 h-4" />
                            </a>
                          )}
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </Reveal>
          )}
        </div>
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
