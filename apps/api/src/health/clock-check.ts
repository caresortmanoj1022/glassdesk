import { Prisma } from '@prisma/client';

/**
 * Time zone rules change (Alberta stopped turning its clocks back on 1 Nov 2026 and stays on
 * UTC-6). Node carries its own copy of the rules, separate from Postgres and from the devices, and
 * an old Node shows every local time an hour off: opening hours, invoice dates, reports, exports.
 * This compares Node's offset for each shop's time zone with Postgres's, so a stale server is
 * reported on /health and in the log instead of quietly being an hour out.
 */

/** Minutes east of UTC for a time zone at an instant, by this Node's rules. */
export function nodeOffsetMinutes(timeZone: string, at: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  }).formatToParts(at);
  const get = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((p) => p.type === type)!.value);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
  return Math.round((asUtc - Math.floor(at.getTime() / 1000) * 1000) / 60_000);
}

export interface ClockMismatch {
  timeZone: string;
  nodeOffsetMinutes: number;
  databaseOffsetMinutes: number;
}

type Raw = { $queryRaw: <T>(q: Prisma.Sql) => Promise<T> };

/** Zones where Node and Postgres disagree right now (empty when they agree). */
export async function clockMismatches(db: Raw, zones: string[]): Promise<ClockMismatch[]> {
  const unique = [...new Set(zones)];
  if (!unique.length) return [];
  const at = new Date();
  const rows = await db.$queryRaw<{ name: string; minutes: number }[]>(
    Prisma.sql`SELECT name, (EXTRACT(EPOCH FROM utc_offset) / 60)::int AS minutes FROM pg_timezone_names WHERE name IN (${Prisma.join(unique)})`,
  );
  return rows
    .map((r) => ({ timeZone: r.name, nodeOffsetMinutes: nodeOffsetMinutes(r.name, at), databaseOffsetMinutes: Number(r.minutes) }))
    .filter((m) => m.nodeOffsetMinutes !== m.databaseOffsetMinutes);
}

export function describeMismatch(m: ClockMismatch): string {
  const h = (min: number) => `UTC${min < 0 ? '-' : '+'}${Math.abs(min) / 60}`;
  return `${m.timeZone}: this Node says ${h(m.nodeOffsetMinutes)}, the database says ${h(m.databaseOffsetMinutes)}`;
}
