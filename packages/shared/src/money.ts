import { APP_CONFIG } from './config';

/**
 * Money is always integer cents. These helpers never use floating point for
 * stored values; quantities (up to 3 decimals) are handled as integer
 * thousandths.
 */

/** Round half away from zero, for integer numerator / positive integer denominator. */
export function divRound(numerator: number, denominator: number): number {
  if (!Number.isSafeInteger(numerator) || !Number.isSafeInteger(denominator) || denominator <= 0) {
    throw new RangeError('divRound expects safe integers and a positive denominator');
  }
  const sign = numerator < 0 ? -1 : 1;
  const abs = Math.abs(numerator);
  const q = Math.floor(abs / denominator);
  const r = abs - q * denominator;
  return sign * (r * 2 >= denominator ? q + 1 : q);
}

/** "1.5" | 1.5 -> 1500 (thousandths). Throws on more than 3 decimals. */
export function quantityToMilli(quantity: string | number): number {
  const s = typeof quantity === 'number' ? String(quantity) : quantity.trim();
  const m = /^(-)?(\d+)(?:\.(\d{1,3}))?$/.exec(s);
  if (!m) throw new RangeError(`Invalid quantity: ${s}`);
  const whole = Number(m[2]);
  const frac = Number((m[3] ?? '').padEnd(3, '0'));
  const v = whole * 1000 + frac;
  return m[1] ? -v : v;
}

/** A stored quantity for display: "10.000" -> "10", "1.500" -> "1.5", "10" stays "10". */
export function formatQuantity(quantity: string): string {
  const s = quantity.trim();
  if (!s.includes('.')) return s || '0';
  return s.replace(/0+$/, '').replace(/\.$/, '') || '0';
}

/** "$1,234.5" | "1234.50" -> 123450. Throws on more than 2 decimals or garbage. */
export function parseDollarsToCents(input: string): number {
  const s = input.trim().replace(/[$,\s]/g, '');
  const m = /^(-)?(\d+)(?:\.(\d{1,2}))?$/.exec(s);
  if (!m) throw new RangeError(`Invalid amount: ${input}`);
  const v = Number(m[2]) * 100 + Number((m[3] ?? '').padEnd(2, '0'));
  return m[1] ? -v : v;
}

const formatter = new Intl.NumberFormat(APP_CONFIG.locale, {
  style: 'currency',
  currency: APP_CONFIG.currency,
});

export function formatCents(cents: number): string {
  return formatter.format(cents / 100);
}
