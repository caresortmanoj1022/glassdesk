import { describe, expect, it } from 'vitest';
import { formatDate, formatDateTime, parseDisplayDate } from './dates';

describe('dates', () => {
  it('shows calendar days as DD/MM/YYYY without shifting them', () => {
    expect(formatDate('2026-12-28')).toBe('28/12/2026');
    expect(formatDate('2027-01-05')).toBe('05/01/2027');
  });

  it('shows moments in time as the day in the business zone', () => {
    // 03:00 UTC on 29 Dec is still 28 Dec in Alberta (UTC−7).
    expect(formatDate('2026-12-29T03:00:00.000Z')).toBe('28/12/2026');
    expect(formatDate(new Date('2026-12-29T03:00:00.000Z'), 'UTC')).toBe('29/12/2026');
  });

  it('adds the time with AM/PM', () => {
    expect(formatDateTime('2026-07-28T21:25:00.000Z')).toBe('28/07/2026 3:25 PM');
    expect(formatDateTime('2026-07-28T06:05:00.000Z')).toBe('28/07/2026 12:05 AM');
  });

  it('shows a dash for empty or broken values', () => {
    expect(formatDate(null)).toBe('—');
    expect(formatDateTime('nope')).toBe('—');
  });

  it('reads typed day/month/year', () => {
    expect(parseDisplayDate('28/12/2026')).toBe('2026-12-28');
    expect(parseDisplayDate('5/1/2027')).toBe('2027-01-05');
    expect(parseDisplayDate('28-12-26')).toBe('2026-12-28');
    expect(parseDisplayDate('28.12.2026')).toBe('2026-12-28');
    expect(parseDisplayDate('28122026')).toBe('2026-12-28');
    expect(parseDisplayDate(' 29/02/2028 ')).toBe('2028-02-29');
  });

  it('refuses days that do not exist', () => {
    expect(parseDisplayDate('29/02/2027')).toBeNull();
    expect(parseDisplayDate('31/04/2026')).toBeNull();
    expect(parseDisplayDate('12/13/2026')).toBeNull();
    expect(parseDisplayDate('2026-12-28')).toBeNull();
    expect(parseDisplayDate('')).toBeNull();
  });
});
