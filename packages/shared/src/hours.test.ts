import { describe, expect, it } from 'vitest';
import { bookingOutsideHours, clock12, openingSummary, type OpeningHours } from './hours';

// Mon–Fri, 8:30 to 5. July 2026 in Edmonton is UTC−6 under both the old and the new rules
// (Alberta stays on UTC−6 all year from November 2026), so 08:30 local = 14:30Z either way.
const nisku: OpeningHours = { name: 'Nisku', timezone: 'America/Edmonton', opensAt: '08:30', closesAt: '17:00', openDays: [1, 2, 3, 4, 5] };
const at = (iso: string) => new Date(iso);

describe('opening hours', () => {
  it('describes the hours the way people read them', () => {
    expect(clock12('08:30')).toBe('8:30 AM');
    expect(clock12('12:00')).toBe('12:00 PM');
    expect(clock12('00:15')).toBe('12:15 AM');
    expect(openingSummary(nisku)).toBe('Mon, Tue, Wed, Thu, Fri, 8:30 AM to 5:00 PM');
    expect(openingSummary({ ...nisku, openDays: [0, 1, 2, 3, 4, 5, 6] })).toBe('Every day, 8:30 AM to 5:00 PM');
  });

  it('accepts a booking inside the hours, including one that ends exactly at closing', () => {
    expect(bookingOutsideHours(nisku, at('2026-07-13T14:30:00Z'), at('2026-07-13T16:00:00Z'))).toBeNull(); // Mon 8:30–10:00
    expect(bookingOutsideHours(nisku, at('2026-07-13T21:30:00Z'), at('2026-07-13T23:00:00Z'))).toBeNull(); // Mon 3:30–5:00 PM
  });

  it('refuses a start before opening or at closing, an end after closing, and closed days', () => {
    const msg = "That time is outside Nisku's opening hours (Mon, Tue, Wed, Thu, Fri, 8:30 AM to 5:00 PM). Pick a time when the shop is open.";
    expect(bookingOutsideHours(nisku, at('2026-07-13T14:00:00Z'), at('2026-07-13T15:00:00Z'))).toBe(msg); // 8:00 start
    expect(bookingOutsideHours(nisku, at('2026-07-13T23:00:00Z'), at('2026-07-13T23:30:00Z'))).toBe(msg); // starts 5:00 PM
    expect(bookingOutsideHours(nisku, at('2026-07-13T22:00:00Z'), at('2026-07-13T23:30:00Z'))).toBe(msg); // ends 5:30 PM
    expect(bookingOutsideHours(nisku, at('2026-07-19T16:00:00Z'), at('2026-07-19T17:00:00Z'))).toBe(msg); // Sunday 10:00
  });

  it('lets a drop-off end on a later open day, but not on a closed one', () => {
    expect(bookingOutsideHours(nisku, at('2026-07-13T22:00:00Z'), at('2026-07-14T16:00:00Z'))).toBeNull(); // Mon 4 PM → Tue 10 AM
    expect(bookingOutsideHours(nisku, at('2026-07-17T22:00:00Z'), at('2026-07-18T16:00:00Z'))).not.toBeNull(); // Fri → Sat
  });

  it('checks only the edges that are being changed', () => {
    // An older booking that ends at 5:30 PM can still have its start moved.
    expect(bookingOutsideHours(nisku, at('2026-07-13T22:00:00Z'), at('2026-07-13T23:30:00Z'), { start: true })).toBeNull();
    expect(bookingOutsideHours(nisku, at('2026-07-13T22:00:00Z'), at('2026-07-13T23:30:00Z'), { end: true })).not.toBeNull();
    expect(bookingOutsideHours(nisku, at('2026-07-13T14:00:00Z'), at('2026-07-13T15:00:00Z'), {})).toBeNull();
  });
});
