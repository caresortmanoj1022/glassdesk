import type { StockCountDto, StockCountLineDto } from '@glassdesk/shared';
import { when } from './count-status';

/**
 * A paper sheet for counting a shop's shelves before typing the numbers in. It leaves out what
 * the system expects, so people write what they see rather than what they expect to see.
 */
export function CountSheet({
  count,
  lines,
  showing,
}: {
  count: StockCountDto;
  lines: StockCountLineDto[];
  showing: string | null;
}) {
  return (
    <article className="bg-white text-[#111]" data-testid="count-sheet">
      <header className="mb-4 flex items-start justify-between gap-6 border-b border-[#111] pb-3">
        <div>
          <h1 className="text-xl font-semibold">
            Stock count #{count.number} · {count.locationName}
          </h1>
          <p className="text-sm">
            Started {when(count.createdAt)}
            {count.createdBy ? ` by ${count.createdBy}` : ''}
            {count.note ? ` · ${count.note}` : ''}
          </p>
          {showing && <p className="text-sm">Showing: {showing}</p>}
        </div>
        <dl className="grid grid-cols-[auto_12rem] gap-x-2 gap-y-3 text-sm">
          <dt>Counted by</dt>
          <dd className="border-b border-[#111]" />
          <dt>Date</dt>
          <dd className="border-b border-[#111]" />
        </dl>
      </header>

      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-[#111] text-left">
            <th className="w-10 py-1.5 pr-2 font-semibold">#</th>
            <th className="w-36 py-1.5 pr-2 font-semibold">Part number</th>
            <th className="py-1.5 pr-2 font-semibold">Description</th>
            <th className="w-16 py-1.5 pr-2 font-semibold">Unit</th>
            <th className="w-28 py-1.5 font-semibold">Counted</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((l, i) => (
            <tr
              key={l.itemId}
              className="break-inside-avoid border-b border-[#bbb]"
              data-testid="count-sheet-line"
            >
              <td className="py-2.5 pr-2 tabular-nums">{i + 1}</td>
              <td className="py-2.5 pr-2 font-semibold">{l.code}</td>
              <td className="py-2.5 pr-2">{l.name}</td>
              <td className="py-2.5 pr-2">{l.unit}</td>
              <td className="py-1">
                <span className="block h-8 rounded border border-[#111]" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {lines.length === 0 && <p className="py-6 text-center">No parts to count.</p>}

      <p className="mt-4 text-xs">
        Write what is on the shelf, 0 if there is none. Then type the numbers into count #
        {count.number} and post it. Stock changes only when the count is posted.
      </p>
    </article>
  );
}
