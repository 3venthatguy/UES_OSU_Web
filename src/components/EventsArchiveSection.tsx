import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, CalendarDays, History } from 'lucide-react';
import archiveData from '../data/eventsArchive.json';
import { Reveal, RevealItem } from './Reveal';
import { getArchivePhoto } from '../assets/images';
import type { ArchivedEvent } from '../types';
import { CONTAINER, BTN_NEUTRAL, BTN_MD, BTN_SM, CARD, PILL } from '../lib/styles';

/** Cast because an empty JSON array would infer as `never[]`. File order is display order. */
const EVENTS = archiveData.events as ArchivedEvent[];

/**
 * Card image. Falls back to a sand placeholder when the `image` field is empty,
 * names a file that isn't on disk, or the URL fails to load.
 */
const ArchiveImage: React.FC<{ event: ArchivedEvent }> = ({ event }) => {
  const [failed, setFailed] = useState(false);
  const src = getArchivePhoto(event.image);

  return (
    <div className="relative aspect-[16/10] w-full bg-[#F3E9DC] overflow-hidden">
      {src && !failed ? (
        <img
          src={src}
          alt={event.title}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
          <CalendarDays className="w-10 h-10 text-[#B03A40]/40" />
        </div>
      )}
    </div>
  );
};

interface EventsArchiveSectionProps {
  onNavigate: (id: string) => void;
}

export const EventsArchiveSection: React.FC<EventsArchiveSectionProps> = ({ onNavigate }) => (
  <section id="events-archive" className="pt-12 sm:pt-16 pb-20 bg-[#FDF8F1]">
    <div className={`${CONTAINER} space-y-12`}>

      {/* Page Header */}
      <Reveal className="text-center max-w-3xl mx-auto space-y-4">
        <span className={`${PILL} tracking-widest bg-white text-[#B03A40]`}>
          <History className="w-3.5 h-3.5 text-[#F07B41]" /> Events Archive
        </span>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2D0A0C] tracking-tight">
          Past Events
        </h2>
        <p className="text-base sm:text-lg text-[#524B47] leading-relaxed">
          Speakers, workshops, competitions and socials UES has hosted, and where to read more about each.
        </p>
      </Reveal>

      {EVENTS.length === 0 ? (
        <Reveal className={`${CARD} p-8 text-center text-sm text-[#605753] max-w-2xl mx-auto`}>
          Our event archive is on its way. Check back soon.
        </Reveal>
      ) : (
        <Reveal stagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {EVENTS.map((event) => (
            <RevealItem key={event.id} className={`${CARD} overflow-hidden flex flex-col`}>
              <ArchiveImage event={event} />

              <div className="p-5 flex-1 flex flex-col gap-3">
                {event.date && (
                  <span className={`${PILL} self-start bg-[#FDF8F1] text-[#B03A40]`}>{event.date}</span>
                )}
                <h3 className="text-lg font-bold text-[#2D0A0C] leading-snug">{event.title}</h3>
                <p className="text-sm text-[#524B47] leading-relaxed">{event.bio}</p>

                {event.link && (
                  <div className="mt-auto pt-2">
                    <a
                      href={event.link}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Learn more about ${event.title} (opens in a new tab)`}
                      className={`group ${BTN_NEUTRAL} ${BTN_SM}`}
                    >
                      <span>Learn more</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:-translate-y-px group-hover:translate-x-px" />
                    </a>
                  </div>
                )}
              </div>
            </RevealItem>
          ))}
        </Reveal>
      )}

      {/* Hand-off back to the live calendar */}
      <Reveal className="flex justify-center">
        <button
          type="button"
          onClick={() => onNavigate('events')}
          className={`group ${BTN_NEUTRAL} ${BTN_MD}`}
        >
          <span>See upcoming events</span>
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
        </button>
      </Reveal>
    </div>
  </section>
);
