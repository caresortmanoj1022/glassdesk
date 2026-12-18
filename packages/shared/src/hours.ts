import { WEEKDAY_LABELS } from './schemas/location';

/** What a location needs for its opening-hours check. */
export interface OpeningHours {
  name: string;
  timezone: string;
  /** "08:30", 24-hour. */
  opensAt: string;
  closesAt: string;
  /** 0 = Sunday … 6 = Saturday. */
  openDays: number[];
}

/** Monday first, the way the calendar shows the week. */
const WEEK = [1, 2, 3, 4, 5, 6, 0];

/** "17:00" → "5:00 PM" */
export function clock12(t: string): string {
  const [h, m] = t.split(':').map(Number) as [number, number];
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

/** "Every day, 8:30 AM to 5:00 PM" or "Mon, Tue, Wed, Thu, Fri, 8:30 AM to 5:00 PM". */
export function openingSummary(l: Pick<OpeningHours, 'opensAt' | 'closesAt' | 'openDays'>): string {
  const days = l.openDays.length === 7 ? 'Every day' : WEEK.filter((d) => l.openDays.includes(d)).map((d) => WEEKDAY_LABELS[d]).join(', ');
  return `${days}, ${clock12(l.opensAt)} to ${clock12(l.closesAt)}`;
}

/** Weekday and "HH:mm" of an instant, in a time zone. */
function localDayTime(at: Date, timeZone: string): { day: number; time: string } {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(at)
      .map((x) => [x.type, x.value]),
  );
  return { day: WEEKDAY_LABELS.indexOf(p.weekday as (typeof WEEKDAY_LABELS)[number]), time: `${p.hour}:${p.minute}` };
}

/**
 * Why a booking breaks the location's opening hours, or null when it fits.
 * A job starts on an open day at or after opening and before closing, and ends on an open day
 * after opening and by closing (a drop-off can end on a later open day).
 * Pass `edges` to check only the end(s) being changed, so older bookings can still be adjusted.
 */
export function bookingOutsideHours(
  l: OpeningHours,
  start: Date,
  end: Date,
  edges: { start?: boolean; end?: boolean } = { start: true, end: true },
): string | null {
  const s = localDayTime(start, l.timezone);
  const e = localDayTime(end, l.timezone);
  const startOk = l.openDays.includes(s.day) && s.time >= l.opensAt && s.time < l.closesAt;
  const endOk = l.openDays.includes(e.day) && e.time > l.opensAt && e.time <= l.closesAt;
  if ((edges.start && !startOk) || (edges.end && !endOk)) {
    return `That time is outside ${l.name}'s opening hours (${openingSummary(l)}). Pick a time when the shop is open.`;
  }
  return null;
}
