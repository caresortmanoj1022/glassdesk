/** Distinct, readable colours for technicians (assigned in name order). */
const PALETTE = [
  { solid: 'oklch(0.55 0.12 210)', soft: 'oklch(0.95 0.03 210)' },
  { solid: 'oklch(0.58 0.14 150)', soft: 'oklch(0.95 0.04 150)' },
  { solid: 'oklch(0.6 0.15 60)', soft: 'oklch(0.96 0.05 70)' },
  { solid: 'oklch(0.55 0.16 300)', soft: 'oklch(0.95 0.03 300)' },
  { solid: 'oklch(0.58 0.17 25)', soft: 'oklch(0.95 0.03 25)' },
  { solid: 'oklch(0.5 0.1 250)', soft: 'oklch(0.94 0.03 250)' },
];
export const UNASSIGNED = { solid: 'oklch(0.6 0.01 250)', soft: 'oklch(0.95 0.005 250)' };

export function colorMap(staffIds: string[]): Map<string, { solid: string; soft: string }> {
  return new Map(staffIds.map((id, i) => [id, PALETTE[i % PALETTE.length]!]));
}
