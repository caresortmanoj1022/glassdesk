import { describe, expect, it } from 'vitest';
import { divRound, formatCents, formatQuantity, parseDollarsToCents, quantityToMilli } from './money';
import { calculateLine, sumLines } from './tax';

describe('money', () => {
  it('shows stored quantities without trailing zeros, keeping whole tens', () => {
    expect(formatQuantity('10')).toBe('10');
    expect(formatQuantity('100')).toBe('100');
    expect(formatQuantity('10.000')).toBe('10');
    expect(formatQuantity('1.500')).toBe('1.5');
    expect(formatQuantity('0.250')).toBe('0.25');
    expect(formatQuantity('0')).toBe('0');
    expect(formatQuantity('0.000')).toBe('0');
  });

  it('rounds half away from zero', () => {
    expect(divRound(5, 10)).toBe(1);
    expect(divRound(4, 10)).toBe(0);
    expect(divRound(-5, 10)).toBe(-1);
    expect(divRound(15, 10)).toBe(2);
  });

  it('parses dollars to cents without floats', () => {
    expect(parseDollarsToCents('$1,234.5')).toBe(123450);
    expect(parseDollarsToCents('0.07')).toBe(7);
    expect(parseDollarsToCents('19.99')).toBe(1999);
    expect(() => parseDollarsToCents('1.999')).toThrow();
    expect(() => parseDollarsToCents('abc')).toThrow();
  });

  it('parses quantities to thousandths', () => {
    expect(quantityToMilli('1.5')).toBe(1500);
    expect(quantityToMilli(2)).toBe(2000);
    expect(quantityToMilli('0.125')).toBe(125);
    expect(() => quantityToMilli('1.2345')).toThrow();
  });

  it('formats CAD', () => {
    expect(formatCents(123450)).toBe('$1,234.50');
  });
});

describe('tax', () => {
  it('calculates GST per line and rounds per line', () => {
    // 3 x $0.33 = $0.99, GST 5% = 4.95c -> 5c
    expect(calculateLine({ quantity: 3, unitPriceCents: 33, taxable: true, taxRateBps: 500 })).toEqual({
      lineSubtotalCents: 99,
      lineTaxCents: 5,
      lineTotalCents: 104,
    });
  });

  it('skips tax on non-taxable lines', () => {
    expect(
      calculateLine({ quantity: '1', unitPriceCents: 45000, taxable: false, taxRateBps: 500 }),
    ).toEqual({ lineSubtotalCents: 45000, lineTaxCents: 0, lineTotalCents: 45000 });
  });

  it('handles fractional quantities', () => {
    // 1.5 h x $89.99 = $134.985 -> $134.99
    expect(calculateLine({ quantity: '1.5', unitPriceCents: 8999, taxable: true, taxRateBps: 500 }))
      .toEqual({ lineSubtotalCents: 13499, lineTaxCents: 675, lineTotalCents: 14174 });
  });

  it('sums per-line tax rather than taxing the total', () => {
    const lines = [1, 2, 3].map(() =>
      calculateLine({ quantity: 1, unitPriceCents: 10, taxable: true, taxRateBps: 500 }),
    );
    // each line: 10c + 0.5c -> 1c tax; total tax 3c (not 1.5c -> 2c)
    expect(sumLines(lines)).toEqual({ subtotalCents: 30, taxCents: 3, totalCents: 33 });
  });
});
