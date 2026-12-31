import type { StockCountDto, StockCountLineDto } from '@glassdesk/shared';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { NISKU } from '@/test/fixtures';
import { CountSheet } from './count-sheet';

const line = (
  code: string,
  name: string,
  expected: number,
  counted: number | null,
): StockCountLineDto => ({
  itemId: `id-${code}`,
  code,
  name,
  unit: 'each',
  expected,
  counted,
  difference: counted === null ? null : counted - expected,
  valueCents: null,
  countedBy: null,
  countedAt: null,
});

const lines = [
  line('DW2273', 'Windshield, Ford F-150 2021–2024', 17, null),
  line('FW4810', 'Windshield, Ram 1500 2019–2024', 4, 3),
];
const count: StockCountDto = {
  id: 'c1',
  number: 7,
  locationId: NISKU.id,
  locationCode: NISKU.code,
  locationName: NISKU.name,
  status: 'OPEN',
  note: 'Year-end count',
  createdAt: '2026-12-31T16:00:00.000Z',
  createdBy: 'Sam Test',
  postedAt: null,
  postedBy: null,
  cancelledAt: null,
  lineCount: 2,
  countedCount: 1,
  lines,
};

describe('CountSheet', () => {
  it('lists each part with a blank box, and leaves out what the system expects or what was typed', () => {
    render(<CountSheet count={count} lines={lines} showing={null} />);
    const sheet = screen.getByTestId('count-sheet');
    expect(sheet).toHaveTextContent('Stock count #7 · Nisku');
    expect(sheet).toHaveTextContent('Started 31/12/2026');
    expect(sheet).toHaveTextContent('by Sam Test · Year-end count');

    // Row number, part number, description, unit and an empty box: no 17 or 4 in system, no 3 counted.
    const rows = screen.getAllByTestId('count-sheet-line').map((r) =>
      within(r)
        .getAllByRole('cell')
        .map((c) => c.textContent),
    );
    expect(rows).toEqual([
      ['1', 'DW2273', 'Windshield, Ford F-150 2021–2024', 'each', ''],
      ['2', 'FW4810', 'Windshield, Ram 1500 2019–2024', 'each', ''],
    ]);
  });

  it('says which parts it shows when the list was filtered', () => {
    render(<CountSheet count={count} lines={lines.slice(0, 1)} showing="Not counted" />);
    expect(screen.getByTestId('count-sheet')).toHaveTextContent('Showing: Not counted');
    expect(screen.getAllByTestId('count-sheet-line')).toHaveLength(1);
  });
});
