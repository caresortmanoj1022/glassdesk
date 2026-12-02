import { divRound, quantityToMilli } from './money';

export interface LineInput {
  quantity: string | number;
  unitPriceCents: number;
  taxable: boolean;
  /** Basis points, 500 = 5.00%. Snapshot of the rate when the line is written. */
  taxRateBps: number;
}

export interface LineAmounts {
  lineSubtotalCents: number;
  lineTaxCents: number;
  lineTotalCents: number;
}

/** Tax is calculated per line and rounded per line (half away from zero). */
export function calculateLine(line: LineInput): LineAmounts {
  const qtyMilli = quantityToMilli(line.quantity);
  const lineSubtotalCents = divRound(qtyMilli * line.unitPriceCents, 1000);
  const lineTaxCents = line.taxable ? divRound(lineSubtotalCents * line.taxRateBps, 10_000) : 0;
  return { lineSubtotalCents, lineTaxCents, lineTotalCents: lineSubtotalCents + lineTaxCents };
}

export function sumLines(lines: LineAmounts[]): {
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
} {
  return lines.reduce(
    (acc, l) => ({
      subtotalCents: acc.subtotalCents + l.lineSubtotalCents,
      taxCents: acc.taxCents + l.lineTaxCents,
      totalCents: acc.totalCents + l.lineTotalCents,
    }),
    { subtotalCents: 0, taxCents: 0, totalCents: 0 },
  );
}

export const GST_BPS = 500;
