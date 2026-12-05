import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { EarthModel } from './EarthModel';
import { Trophy, Calendar, ArrowRight } from 'lucide-react';
import siteConfig from '../data/siteConfig.json';
import generalData from '../data/general.json';
import caseCompData from '../data/caseComp.json';
import type { GeneralMeeting } from '../types';
import { CONTAINER, BTN_BASE, BTN_MD, BTN_NEUTRAL, BTN_PRIMARY, BTN_SM, CARD, CARD_FRAME } from '../lib/styles';
import { Reveal, RevealItem, RevealGate, useSettleTransform } from './Reveal';
import {
  heroGlobe,
  heroHeadlineLine,
  heroIntro,
  heroPhotoFrame,
  heroPhotoZoom,
  heroTail,
  HERO_INTRO_MAX_MS,
} from '../lib/motion';
import { Photo } from './Photo';
import { HOME_PHOTOS } from '../assets/images';
import { HERO_ROW_CLASS, STAGE_CLASS } from '../lib/heroStage';

/**
 * Landing hero, and the launch sequence that introduces it.
 *
 * Two columns from lg up: a club photo with the title, subtitle and calls to
 * action on the left, and the globe stage on the right — the 3D Earth, and the
 * region card that opens beneath it when a pin is clicked (EarthModel and
 * RegionCard own that interaction). Below lg the columns stack, photo first.
 *
 * The splash is an overlay rather than a gate (see the header comment in
 * SplashScreen.tsx), so this section is fully mounted and painted — model
 * downloaded, globe already spinning — before the curtain ever lifts. Left
 * alone, that means the hero is simply *there* the instant the orange panel
 * clips away, which is the one thing an arrival animation is supposed to avoid.
 *
 * So the top block holds itself back until `RevealGate` opens, then plays once:
 * the photo wipes up out of its bottom edge, the two title lines rise out of
 * their masks, the globe grows in the right-hand column, and finally the
 * subtitle and buttons. The globe's beat is by far the longest and deliberately
 * overruns the others — it is still expanding after the text has landed, which
 * is what makes the elements read as one movement instead of a queue. Timings
 * live in src/lib/motion.ts.
 */

const HEADLINE_LINES = siteConfig.hero.headline_lines;

/** Weekly general meeting, from general.json — the same record the Events page shows. */
const MEETING: GeneralMeeting = generalData.generalMeeting;
/** "Every Wednesday" → "WED" for the date tile; falls back to "WKLY" if no weekday is named. */
const MEETING_DAY =
  MEETING.date.match(/(mon|tue|wed|thu|fri|sat|sun)[a-z]*/i)?.[1].toUpperCase() ?? 'WKLY';
/** "7:00 PM" → "7PM"; dropping ":00" keeps it inside the 48px tile. */
const MEETING_HOUR = MEETING.time.replace(':00', '').replace(/\s+/g, '');

/**
 * Whether the sequence has already run in this session.
 *
 * Module-level rather than component state, because the whole point is to
 * survive a *remount*: picking any other tab unmounts HeroSection (App's
 * `<AnimatePresence mode="wait">` swaps the page out entirely), so without this
 * the globe would re-grow from nothing every single time the user clicked Home.
 */
let introPlayed = false;

interface HeroSectionProps {
  onNavigate: (id: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onNavigate }) => {
  // `splashDone && pageEntered` — the curtain has finished lifting and the page
  // has settled. Exactly the cue the sequence waits on.
  const gateOpen = useContext(RevealGate);
  const reduce = useReducedMotion() ?? false;

  // Read once, so every render in this mount agrees on whether it is replaying.
  const alreadyPlayed = useRef(introPlayed).current;
  const play = alreadyPlayed || gateOpen;

  // Drives the two things that must not apply mid-flight: the globe is inert
  // until it has finished growing, and `will-change` is dropped once it has.
  const [settled, setSettled] = useState(alreadyPlayed);

  const globeRef = useRef<HTMLDivElement>(null);
  const settleGlobe = useSettleTransform(globeRef);

  const handleIntroComplete = useCallback((definition: unknown) => {
    if (definition !== 'visible') return;
    introPlayed = true;
    setSettled(true);
  }, []);

  // Failsafe, mirroring App.tsx's `pageEntered` timer: if onAnimationComplete
  // never fires, the hero must not be left invisible and undraggable.
  useEffect(() => {
    if (!play || settled) return;
    const timer = window.setTimeout(() => {
      introPlayed = true;
      setSettled(true);
    }, HERO_INTRO_MAX_MS);
    return () => window.clearTimeout(timer);
  }, [play, settled]);

  return (
    <section id="hero" className="relative pt-10 sm:pt-12 lg:pt-14 pb-16 bg-[#FDF8F1] overflow-hidden">
      {/* Background Decorative Soft Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#B03A400A_1px,transparent_1px),linear-gradient(to_bottom,#B03A400A_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      <div className={`${CONTAINER} relative z-10 space-y-12`}>
        {/*
          Launch Sequence Container.

          Owns only the opening beat of held breath; each child below carries its
          own delay off that, so the order is stated once in motion.ts rather
          than being an emergent property of the DOM order here. Framer stops
          propagating variants at any child that declares its own `animate`,
          which is why the bento grid's <Reveal> further down is untouched by
          this and keeps its independent scroll behaviour.
        */}
        <motion.div
          initial={alreadyPlayed ? 'visible' : 'hidden'}
          animate={play ? 'visible' : 'hidden'}
          variants={heroIntro(reduce)}
          onAnimationComplete={handleIntroComplete}
          className={`grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-16 ${HERO_ROW_CLASS}`}
        >
          {/* Left column: photo, title, subtitle, calls to action. From lg it
              fills the row's height, and the photo takes whatever the text
              leaves — so on a short screen the photo crops wider rather than
              pushing the buttons below the fold. */}
          <div className="lg:col-span-6 xl:col-span-7 flex flex-col gap-7 lg:min-h-0">
            {/*
              The photo. The outer element owns the clip that wipes it open
              from the bottom edge; the inner one eases back from a slight
              push-in underneath that clip. Above the fold, so it loads at high
              priority — it is the largest thing in the first viewport.
            */}
            <motion.div variants={heroPhotoFrame(reduce)} className="lg:flex-1 lg:min-h-0">
              <motion.div variants={heroPhotoZoom(reduce)} className="lg:h-full">
                <Photo
                  photo={HOME_PHOTOS.panelRealTalk}
                  priority
                  className="w-full aspect-[4/3] lg:aspect-auto lg:h-full"
                />
              </motion.div>
            </motion.div>

            <div className="space-y-5 shrink-0">
              {/*
                Title. Each line is its own `overflow-hidden` mask with the
                text sitting one full line-height below it at rest, so it rises
                into view out of an edge that is never drawn.

                `leading-[1.05]` is the tightest this can go: the mask clips to
                the line box, and below a line-height of 1 the caps of a black
                weight overshoot it and get shaved off along the top.

                The size tracks the *column*, not the page, so that "Fostering
                Tomorrow's" — the longer line — stays on one line at every
                width: the full content width while the columns are stacked,
                about 45% of the viewport once they sit side by side at lg.
              */}
              <h1 className="font-sans font-black uppercase tracking-tight leading-[1.05] text-[clamp(1.5rem,7vw,3.25rem)] lg:text-[clamp(1.75rem,3.5vw,3.1rem)] text-[#B03A40]">
                {HEADLINE_LINES.map((line, index) => (
                  <span key={line} className="block overflow-hidden">
                    <motion.span
                      className="block"
                      custom={index}
                      variants={heroHeadlineLine(reduce)}
                    >
                      {line}
                    </motion.span>
                  </span>
                ))}
              </h1>

              {/* Subtitle beside the buttons from xl, stacked above them below that. */}
              <motion.div
                variants={heroTail(reduce)}
                className="flex flex-col xl:flex-row xl:items-center gap-6"
              >
                <p className="flex-1 text-base sm:text-lg font-medium text-[#524B47] leading-relaxed">
                  {siteConfig.hero.subheading}
                </p>

                <div className="flex flex-wrap xl:flex-col xl:items-stretch gap-3 shrink-0">
                  <button
                    onClick={() => onNavigate('case-comp')}
                    className={`${BTN_PRIMARY} ${BTN_MD}`}
                  >
                    <Trophy className="w-4 h-4 text-[#F07B41]" />
                    <span>Case Comp ({caseCompData.prizePoolTotal} Prize)</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => onNavigate('events')}
                    className={`${BTN_NEUTRAL} ${BTN_MD}`}
                  >
                    <Calendar className="w-4 h-4 text-[#B03A40]" />
                    <span>Upcoming Events</span>
                  </button>
                </div>
              </motion.div>
            </div>
          </div>

          {/*
            Right column: the globe stage.

            A fixed-height box (STAGE_CLASS) so it never changes size while the
            region card opens and closes inside it — the card and the dollied-
            out globe share this box, and the page around it never reflows.

            It grows in about its own centre. Scaling the wrapper costs nothing
            and needs no cooperation from EarthModel: the canvas renders at full
            resolution and is only *displayed* smaller, and `pinAt()` derives
            its hit targets from getBoundingClientRect(), which already accounts
            for the transform. It is still held inert until settled — a
            half-grown globe should not be grabbable.
          */}
          <motion.div
            ref={globeRef}
            variants={heroGlobe(reduce)}
            onAnimationComplete={settleGlobe}
            style={{
              transformOrigin: '50% 50%',
              willChange: settled ? undefined : 'transform, opacity',
            }}
            className={`relative z-10 w-full lg:col-span-6 xl:col-span-5 ${STAGE_CLASS} ${
              settled ? '' : 'pointer-events-none'
            }`}
          >
            <EarthModel />
          </motion.div>
        </motion.div>

        {/* Hero Bento Grid Highlights Row */}
        {/* Two columns at md (the third card spans both), the 5/4/3 split from lg. */}
        <Reveal stagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 pt-6">

          {/* Bento Card 1: Mission & Membership Metrics */}
          <RevealItem className={`lg:col-span-5 ${CARD} p-6 sm:p-8 flex flex-col justify-between space-y-6`}>
            <div className="space-y-3">
              <span className="text-[10px] uppercase tracking-widest font-bold text-[#F07B41]">Our Mission</span>
              <h3 className="text-2xl font-bold text-[#B03A40] leading-tight">
                Empowering students through rigorous analytical discourse and professional development.
              </h3>
              <p className="text-sm text-[#524B47] leading-relaxed">
                Bridging the gap between theoretical economics and real-world policy & finance for {generalData.activeMembers} undergraduate members.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t-2 border-[#1C1817]">
              <div>
                <div className="text-2xl font-black text-[#B03A40]">{generalData.activeMembers}</div>
                <div className="text-[11px] font-semibold text-[#605753] uppercase tracking-wider">Active Members</div>
              </div>
              <div>
                <div className="text-2xl font-black text-[#F07B41]">{caseCompData.prizePoolTotal}</div>
                <div className="text-[11px] font-semibold text-[#605753] uppercase tracking-wider">Case Comp Pool</div>
              </div>
            </div>
          </RevealItem>

          {/* Bento Card 2: Featured Events Preview */}
          <RevealItem className={`lg:col-span-4 ${CARD} p-6 sm:p-8 flex flex-col justify-between space-y-4`}>
            <div>
              <span className="text-[10px] uppercase tracking-widest font-bold text-[#F07B41] mb-4 block">
                Weekly Meeting
              </span>
              <div className="flex items-center gap-4 p-2.5 rounded-xl bg-[#FDF8F1]">
                <div className="w-12 h-12 rounded-lg bg-[#B03A40]/10 flex flex-col items-center justify-center text-[#B03A40] font-bold shrink-0">
                  <span className="text-[10px]">{MEETING_DAY}</span>
                  <span className="text-sm leading-none">{MEETING_HOUR}</span>
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-[#1C1817]">{MEETING.title}</h4>
                  <p className="text-[11px] text-[#605753]">
                    {MEETING.location} • {MEETING.date}, {MEETING.time}
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => onNavigate('events')}
              className={`${BTN_BASE} ${BTN_SM} w-full bg-[#FDF8F1] hover:bg-white text-[#B03A40]`}
            >
              <span>View Full Calendar</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </RevealItem>

          {/* Bento Card 3: High Impact Solid Accent Box */}
          <RevealItem className={`md:col-span-2 lg:col-span-3 ${CARD_FRAME} bg-[#B03A40] p-6 sm:p-8 text-white flex flex-col justify-between space-y-6`}>
            <span className="text-[10px] uppercase tracking-widest font-bold text-[#FFD3B5]">
              Active Resources
            </span>
            <div className="space-y-1">
              <h4 className="text-4xl font-black tracking-tight">24+</h4>
              <p className="text-xs font-medium text-white/80 leading-relaxed">
                Exclusive Datasets, Econometrics Repositories & Exam Guides
              </p>
            </div>
            <button
              onClick={() => onNavigate('resources')}
              className={`${BTN_BASE} ${BTN_SM} w-full bg-white text-[#B03A40] hover:bg-[#FDF8F1]`}
            >
              Access Resource Archive
            </button>
          </RevealItem>

        </Reveal>
      </div>
    </section>
  );
};
