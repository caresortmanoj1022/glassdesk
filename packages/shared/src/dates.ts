import { APP_CONFIG } from './config';

/**
 * How dates are shown everywhere: screens, PDFs, CSV files and the activity log.
 * The client asked for day/month/year, written with numbers.
 * Dates are still stored and sent between the apps as ISO (YYYY-MM-DD, or full timestamps in UTC).
 */
export const DATE_FORMAT_HINT = 'DD/MM/YYYY';

const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

const formatters = new Map<string, Intl.DateTimeFormat>();

function partsOf(at: Date, timeZone: string): Record<string, string> {
  let f = formatters.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
    formatters.set(timeZone, f);
  }
  return Object.fromEntries(f.formatToParts(at).map((p) => [p.type, p.value]));
}

function toDate(value: Date | string): Date | null {
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * A date as DD/MM/YYYY. A calendar day ("2026-12-28") is shown as is; a moment in time is
 * shown as the day it was in `timeZone` (the business's zone by default).
 */
export function formatDate(value: Date | string | null | undefined, timeZone: string = APP_CONFIG.defaultTimezone): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'string') {
    const m = ISO_DAY.exec(value);
    if (m) return `${m[3]}/${m[2]}/${m[1]}`;
  }
  const d = toDate(value);
  if (!d) return '—';
  const p = partsOf(d, timeZone);
  return `${p.day}/${p.month}/${p.year}`;
}

/** A moment in time as "DD/MM/YYYY h:mm AM" in `timeZone` (the business's zone by default). */
export function formatDateTime(value: Date | string | null | undefined, timeZone: string = APP_CONFIG.defaultTimezone): string {
  if (value === null || value === undefined || value === '') return '—';
  const d = toDate(value);
  if (!d) return '—';
  const p = partsOf(d, timeZone);
  return `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute} ${p.dayPeriod}`;
}

/**
 * Reads a date typed as day/month/year ("28/12/2026", "28-12-2026", "28.12.2026", "28122026",
 * or a two-digit year like "28/12/26") and returns it as YYYY-MM-DD, or null if it isn't a real day.
 */
export function parseDisplayDate(text: string): string | null {
  const t = text.trim();
  let m = /^(\d{1,2})[/.\-\s](\d{1,2})[/.\-\s](\d{2}|\d{4})$/.exec(t);
  if (!m && /^\d{8}$/.test(t)) m = [t, t.slice(0, 2), t.slice(2, 4), t.slice(4)] as unknown as RegExpExecArray;
  if (!m) return null;
  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = m[3]!.length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || year < 1900 || year > 2999) return null;
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (day > last) return null;
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}
