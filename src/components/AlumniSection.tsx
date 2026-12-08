import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Linkedin, ArrowRight } from 'lucide-react';
import officersData from '../data/officers.json';
import { Reveal } from './Reveal';
import { Alumnus } from '../types';
import { CONTAINER, BTN_NEUTRAL, BTN_MD, BTN_SM, CARD, FOCUS, PILL } from '../lib/styles';

/** Cast because an empty JSON array would infer as `never[]`. */
const ALUMNI = officersData.alumni as Alumnus[];

/**
 * Order of positions in the filter row and when ranking people. Titles not
 * listed here follow in alphabetical order, and the generic "Officer"
 * placeholder always comes last.
 */
const POSITION_RANK = [
  'President',
  'Vice President',
  'VP of Membership',
  'VP of Finance',
  'VP of Management',
  'VP of Project Development',
  'VP of Project Management',
  'VP of Outreach',
  'VP of Marketing',
];

const SEASON_ORDER: Record<string, number> = { SP: 1, SU: 2, AU: 3 };

/**
 * Chronological sort key for a semester code: "AU25" → 20253, "SP26" → 20261.
 * Also accepts a 4-digit year or an apostrophe ("AU 2025", "SP'26").
 * Anything unparseable sorts last.
 */
function termKey(term: string): number {
  const match = term.trim().match(/^(SP|SU|AU)\s*'?(\d{2}|\d{4})$/i);
  if (!match) return -Infinity;
  const year = Number(match[2]);
  return (year < 100 ? 2000 + year : year) * 10 + SEASON_ORDER[match[1].toUpperCase()];
}

function byTermNewestFirst(a: string, b: string): number {
  return termKey(b) - termKey(a) || a.localeCompare(b);
}

function positionRank(title: string): number {
  if (title === 'Officer') return Number.MAX_SAFE_INTEGER;
  const i = POSITION_RANK.indexOf(title);
  return i === -1 ? POSITION_RANK.length : i;
}

function byPosition(a: string, b: string): number {
  return positionRank(a) - positionRank(b) || a.localeCompare(b);
}

/** Highest-ranked title a person held. */
function bestRank(person: Alumnus): number {
  return Math.min(...person.titles.map(positionRank), Number.MAX_SAFE_INTEGER);
}

/** Most recent semester a person was active. */
function latestTerm(person: Alumnus): number {
  return Math.max(...person.terms.map(termKey), -Infinity);
}

/** Most recent first, then highest position, then name. Each person appears once. */
const SORTED_ALUMNI = [...ALUMNI].sort(
  (a, b) => latestTerm(b) - latestTerm(a) || bestRank(a) - bestRank(b) || a.name.localeCompare(b.name),
);

const TERM_OPTIONS = [...new Set(ALUMNI.flatMap((p) => p.terms))].sort(byTermNewestFirst);
const TITLE_OPTIONS = [...new Set(ALUMNI.flatMap((p) => p.titles))].sort(byPosition);

/** One labelled row of single-select chips with an "All" option. */
const FilterRow: React.FC<{
  label: string;
  options: string[];
  value: string | null;
  onChange: (value: string | null) => void;
}> = ({ label, options, value, onChange }) => {
  const chip = (key: string, text: string, active: boolean, next: string | null) => (
    <button
      key={key}
      type="button"
      aria-pressed={active}
      onClick={() => onChange(next)}
      className={`${FOCUS} px-3.5 py-1.5 pointer-coarse:py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors duration-200 ${
        active ? 'bg-[#B03A40] text-white' : 'bg-white text-[#524B47] hover:text-[#2D0A0C] hover:bg-[#F3E9DC]'
      }`}
    >
      {text}
    </button>
  );

  return (
    <div role="group" aria-label={`Filter by ${label.toLowerCase()}`} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
      <span className="text-[10px] font-bold uppercase tracking-widest text-[#F07B41] sm:w-20 shrink-0">
        {label}
      </span>
      <div className="flex flex-wrap gap-2">
        {chip('__all', 'All', value === null, null)}
        {options.map((option) => chip(option, option, value === option, option))}
      </div>
    </div>
  );
};

interface AlumniSectionProps {
  onNavigate: (id: string) => void;
}

export const AlumniSection: React.FC<AlumniSectionProps> = ({ onNavigate }) => {
  const [term, setTerm] = useState<string | null>(null);
  const [title, setTitle] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();

  const visible = useMemo(
    () =>
      SORTED_ALUMNI.filter(
        (person) =>
          (term === null || person.terms.includes(term)) &&
          (title === null || person.titles.includes(title)),
      ),
    [term, title],
  );

  const clearFilters = () => {
    setTerm(null);
    setTitle(null);
  };

  return (
    <section id="alumni" className="pt-12 sm:pt-16 pb-20 bg-[#FDF8F1]">
      <div className={`${CONTAINER} space-y-12`}>

        {/* Page Header */}
        <Reveal className="text-center max-w-3xl mx-auto space-y-4">
          <span className={`${PILL} tracking-widest bg-white text-[#B03A40]`}>
            Alumni Network
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2D0A0C] tracking-tight">
            The Officers Who Built UES
          </h2>
          <p className="text-base sm:text-lg text-[#524B47] leading-relaxed">
            Former executive board members, with the positions they held and the semesters they served. Reach out — they are happy to help current members.
          </p>
        </Reveal>

        {ALUMNI.length === 0 ? (
          <Reveal className={`${CARD} p-8 text-center text-sm text-[#605753] max-w-2xl mx-auto`}>
            Our alumni directory is on its way. Check back soon.
          </Reveal>
        ) : (
          <div className="space-y-6 max-w-4xl mx-auto">
            {/* Filters */}
            <Reveal className="space-y-3">
              <FilterRow label="Semester" options={TERM_OPTIONS} value={term} onChange={setTerm} />
              <FilterRow label="Position" options={TITLE_OPTIONS} value={title} onChange={setTitle} />
            </Reveal>

            <Reveal className="space-y-4">
              <p aria-live="polite" className="text-xs text-[#605753]">
                Showing {visible.length} of {ALUMNI.length} alumni
              </p>

              {visible.length === 0 ? (
                <div className={`${CARD} p-8 text-center space-y-4`}>
                  <p className="text-sm text-[#605753]">No alumni match these filters.</p>
                  <button type="button" onClick={clearFilters} className={`${BTN_NEUTRAL} ${BTN_SM}`}>
                    Clear filters
                  </button>
                </div>
              ) : (
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <AnimatePresence mode="popLayout" initial={false}>
                    {visible.map((person) => (
                      <motion.li
                        key={person.name}
                        layout={!reduceMotion}
                        initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: reduceMotion ? 1 : 0.97 }}
                        transition={{ duration: reduceMotion ? 0 : 0.2, ease: 'easeOut' }}
                        className={`${CARD} p-5 space-y-3`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 space-y-1">
                            <h3 className="text-base font-bold text-[#2D0A0C]">{person.name}</h3>
                            <p className="text-xs text-[#605753] leading-relaxed">
                              {[...person.titles].sort(byPosition).map((t, i) => (
                                <React.Fragment key={t}>
                                  {i > 0 && ' · '}
                                  <span className={t === title ? 'font-bold text-[#B03A40]' : undefined}>{t}</span>
                                </React.Fragment>
                              ))}
                            </p>
                          </div>
                          {person.linkedin && (
                            <a
                              href={person.linkedin}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`${person.name} on LinkedIn`}
                              className={`${FOCUS} shrink-0 w-8 h-8 pointer-coarse:w-10 pointer-coarse:h-10 rounded-lg bg-[#0B66C2] text-white flex items-center justify-center hover:bg-[#0A58A8] transition-colors`}
                            >
                              <Linkedin className="w-4 h-4" />
                            </a>
                          )}
                        </div>

                        {person.terms.length > 0 && (
                          <ul aria-label="Semesters active" className="flex flex-wrap gap-1.5">
                            {[...person.terms].sort((a, b) => byTermNewestFirst(b, a)).map((t) => (
                              <li
                                key={t}
                                className={`${PILL} ${t === term ? 'bg-[#B03A40] text-white' : 'bg-[#FDF8F1] text-[#B03A40]'}`}
                              >
                                {t.toUpperCase()}
                              </li>
                            ))}
                          </ul>
                        )}
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </Reveal>
          </div>
        )}

        {/* Hand-off to current leadership */}
        <Reveal className="flex justify-center">
          <button
            type="button"
            onClick={() => onNavigate('leadership')}
            className={`group ${BTN_NEUTRAL} ${BTN_MD}`}
          >
            <span>Meet the current Executive Board</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </Reveal>
      </div>
    </section>
  );
};
