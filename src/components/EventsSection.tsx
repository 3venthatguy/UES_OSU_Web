import React from 'react';
import generalData from '../data/general.json';
import type { GeneralMeeting } from '../types';
import { Calendar, CalendarClock, Clock, MapPin } from 'lucide-react';
import { Reveal } from './Reveal';
import { calendar, GOOGLE_CALENDAR_EMBED_URL, hasCalendar } from '../lib/calendar';
import { CARD, CONTAINER, PILL } from '../lib/styles';

const meeting: GeneralMeeting = generalData.generalMeeting;

/** Shared by the iframe and its placeholder so the page never jumps when the URL is filled in. */
const CALENDAR_HEIGHT = 'h-[560px] md:h-[700px]';

export const EventsSection: React.FC = () => (
  <section id="events" className="pt-12 sm:pt-16 pb-20 bg-[#FDF8F1]">
    <div className={`${CONTAINER} space-y-10`}>

      {/* Header */}
      <Reveal className="space-y-2 max-w-xl">
        <span className={`${PILL} tracking-widest bg-white text-[#B03A40]`}>
          <Calendar className="w-3.5 h-3.5 text-[#F07B41]" /> Society Calendar
        </span>
        <h2 className="text-3xl sm:text-4xl font-black text-[#2D0A0C] tracking-tight">
          Upcoming Events & Workshops
        </h2>
        <p className="text-sm text-[#524B47]">
          Connect with leading economists, corporate recruiters, and fellow student researchers.
        </p>
      </Reveal>

      {/* Weekly General Meeting */}
      <Reveal className={`${CARD} max-w-5xl mx-auto p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#F07B41]">
            Weekly Meeting
          </span>
          <h3 className="text-lg sm:text-xl font-bold text-[#2D0A0C]">{meeting.title}</h3>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-[#524B47]">
          <div className="flex items-center gap-2">
            <CalendarClock className="w-4 h-4 text-[#B03A40]" />
            <span>{meeting.date}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#B03A40]" />
            <span>{meeting.time}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#F07B41]" />
            <span>{meeting.location}</span>
          </div>
        </div>
      </Reveal>

      {/*
        Google Calendar embed.
        Google serves this live, so the page is always current with no build
        step and no API key. The white frame is deliberate: Google's embed
        renders light-only and has no theming parameter, so rather than
        filter-hacking it to match we present it as an intentional light panel.

        Until calendar.json has a URL, a placeholder of the same size stands in —
        an <iframe src=""> would load this very page inside itself.
      */}
      <Reveal className="max-w-5xl mx-auto">
        <div className={`${CARD} p-2 md:p-3 overflow-hidden`}>
          {hasCalendar ? (
            <iframe
              id="events-google-calendar-embed"
              title={calendar.title}
              src={GOOGLE_CALENDAR_EMBED_URL}
              loading="lazy"
              className={`w-full ${CALENDAR_HEIGHT} border-0 rounded-xl block`}
            />
          ) : (
            <div
              className={`w-full ${CALENDAR_HEIGHT} rounded-xl bg-[#FDF8F1] flex flex-col items-center justify-center gap-3 text-center px-6`}
            >
              <Calendar className="w-8 h-8 text-[#B03A40]" />
              <p className="text-base font-bold text-[#2D0A0C]">Calendar coming soon</p>
              <p className="text-sm text-[#524B47] max-w-sm">
                Our full event calendar will appear here. In the meantime, join us at every general meeting.
              </p>
            </div>
          )}
        </div>
      </Reveal>
    </div>
  </section>
);
