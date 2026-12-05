/**
 * The society's public Google Calendar, typed.
 *
 * Every surface that shows or links to the calendar reads it from
 * `src/data/calendar.json` through this module — components should never
 * inline a calendar URL. Pointing the site at a different calendar is a
 * one-line edit to that JSON, and every surface follows.
 *
 * `embedUrl` is the `https://calendar.google.com/calendar/embed?src=...` link
 * from Google Calendar → Settings → Integrate calendar. While it is blank the
 * Events page shows a placeholder instead of an empty frame.
 */
import calendarData from '../data/calendar.json';
import type { CalendarConfig } from '../types';

export const calendar: CalendarConfig = calendarData;

export const GOOGLE_CALENDAR_EMBED_URL = calendar.embedUrl;

/** False until a real embed URL has been filled in. */
export const hasCalendar = calendar.embedUrl.trim() !== '';
