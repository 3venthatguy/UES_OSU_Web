import React from 'react';
import { ArrowRight, ArrowUpRight, Calendar, Landmark } from 'lucide-react';
import fedChallengeData from '../data/fedChallenge.json';
import { Reveal, RevealItem } from './Reveal';
import type { FedChallengeInfo } from '../types';
import { CONTAINER, BTN_MD, BTN_NEUTRAL, BTN_PRIMARY, CARD, PILL } from '../lib/styles';

/** Cast so empty `highlights` / `timeline` arrays don't infer as `never[]`. */
const DATA = fedChallengeData as FedChallengeInfo;

interface FedChallengeSectionProps {
  onNavigate: (id: string) => void;
}

export const FedChallengeSection: React.FC<FedChallengeSectionProps> = ({ onNavigate }) => (
  <section id="fed-challenge" className="pt-12 sm:pt-16 pb-20 bg-[#FDF8F1]">
    <div className={`${CONTAINER} space-y-16`}>

      {/* Page Header */}
      <Reveal className="text-center max-w-3xl mx-auto space-y-4">
        <span className={`${PILL} tracking-widest bg-white text-[#B03A40]`}>
          <Landmark className="w-3.5 h-3.5 text-[#F07B41]" /> Competition
        </span>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2D0A0C] tracking-tight">
          {DATA.title}
        </h2>
        {DATA.tagline && (
          <p className="text-base sm:text-lg text-[#524B47] leading-relaxed">{DATA.tagline}</p>
        )}
      </Reveal>

      {/* About + CTA */}
      <Reveal className={`${CARD} p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6`}>
        <div className="space-y-3 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#F07B41]">
              About the Challenge
            </span>
            {DATA.season && (
              <span className={`${PILL} bg-[#FDF8F1] text-[#B03A40]`}>{DATA.season}</span>
            )}
          </div>
          <p className="text-sm sm:text-base text-[#524B47] leading-relaxed">{DATA.about}</p>
        </div>

        {DATA.link.url && (
          <a
            href={DATA.link.url}
            target="_blank"
            rel="noreferrer"
            className={`group shrink-0 self-start md:self-center ${BTN_PRIMARY} ${BTN_MD} whitespace-nowrap`}
          >
            <span>{DATA.link.label || 'Learn more'}</span>
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:-translate-y-px group-hover:translate-x-px" />
          </a>
        )}
      </Reveal>

      {/* Highlights */}
      {DATA.highlights.length > 0 && (
        <div className="space-y-6">
          <Reveal>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#F07B41]">Why Compete</span>
            <h3 className="text-2xl font-black text-[#2D0A0C] mt-1">What to Expect</h3>
          </Reveal>

          <Reveal stagger className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {DATA.highlights.map((item, idx) => (
              <RevealItem key={idx} className={`${CARD} p-6 space-y-3`}>
                <span className={`${PILL} bg-[#FDF8F1] text-[#B03A40]`}>
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h4 className="text-base font-bold text-[#2D0A0C]">{item.title}</h4>
                <p className="text-xs text-[#524B47] leading-relaxed">{item.desc}</p>
              </RevealItem>
            ))}
          </Reveal>
        </div>
      )}

      {/* Timeline — same treatment as the Case Competition schedule */}
      {DATA.timeline.length > 0 && (
        <Reveal className={`${CARD} p-8 space-y-8`}>
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-xl font-bold text-[#2D0A0C] flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#B03A40]" /> Challenge Timeline
            </h3>
            {DATA.season && (
              <span className="text-[10px] font-bold text-[#B03A40] uppercase tracking-widest">{DATA.season}</span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {DATA.timeline.map((step, idx) => (
              <div key={idx} className="bg-[#FDF8F1] rounded-xl p-4 space-y-2">
                <div className="text-xs font-black text-[#B03A40]">{step.date}</div>
                <h5 className="text-xs font-bold text-[#2D0A0C] leading-snug">{step.title}</h5>
                <p className="text-[11px] text-[#605753] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </Reveal>
      )}

      {/* Hand-off to the sibling competition */}
      <Reveal className="flex justify-center">
        <button
          type="button"
          onClick={() => onNavigate('case-comp')}
          className={`group ${BTN_NEUTRAL} ${BTN_MD}`}
        >
          <span>See the UES Case Competition</span>
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
        </button>
      </Reveal>
    </div>
  </section>
);
