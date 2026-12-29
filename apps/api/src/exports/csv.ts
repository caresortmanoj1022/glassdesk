/** A cell: text is quoted and guarded, numbers are written as they are, null is empty. */
export type Cell = string | number | boolean | null | undefined;

/**
 * Text that a spreadsheet would read as a formula (=, +, -, @, tab, carriage return) gets a
 * leading apostrophe, so a customer named "=HYPERLINK(...)" cannot run anything when opened.
 */
function text(v: string): string {
  const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  return /[",\r\n]/.test(safe) || safe !== safe.trim() ? `"${safe.replace(/"/g, '""')}"` : safe;
}

function cell(v: Cell): string {
  if (v === null || v === undefined) return '';
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : '';
  if (typeof v === 'boolean') return v ? 'Yes' : 'No';
  return text(v);
}

/** RFC 4180 CSV with a byte-order mark, so Excel opens accented names correctly. */
export function toCsv(headers: string[], rows: Cell[][]): string {
  return '\uFEFF' + [headers, ...rows].map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
}

/** Cents as a plain dollar number for spreadsheets: 12345 → 123.45. */
export const dollars = (cents: number | null | undefined) => (cents === null || cents === undefined ? null : cents / 100);

/** "17/12/2026 09:30" (day/month/year, 24-hour clock) in the given time zone. */
export function localDateTime(at: Date | null | undefined, timeZone: string): string | null {
  if (!at) return null;
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
      .formatToParts(at)
      .map((x) => [x.type, x.value]),
  );
  return `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}`;
}

/** The instant a calendar day starts in a time zone ("2026-12-17" in Edmonton → 07:00 UTC). */
export function startOfDay(date: string, timeZone: string): Date {
  const guess = new Date(`${date}T00:00:00Z`);
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
      .formatToParts(guess)
      .map((x) => [x.type, x.value]),
  );
  const asLocal = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute), Number(p.second));
  return new Date(guess.getTime() - (asLocal - guess.getTime()));
}

/**
 * Reads RFC 4180 CSV (quoted cells, doubled quotes, CR/LF or LF, an optional byte-order mark)
 * into rows keyed by header. Headers are matched loosely: trimmed and lower-cased. A leading
 * apostrophe that our own export adds to formula-looking text is removed again.
 */
export function parseCsv(input: string): Record<string, string>[] {
  const text = input.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"' && cur === '') quoted = true;
    else if (ch === ',') {
      row.push(cur);
      cur = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cur);
      rows.push(row);
      row = [];
      cur = '';
    } else cur += ch;
  }
  if (quoted) throw new Error('The file ends inside a quoted cell');
  if (cur !== '' || row.length) {
    row.push(cur);
    rows.push(row);
  }
  const [header, ...body] = rows.filter((r) => r.some((c) => c.trim() !== ''));
  if (!header) return [];
  const keys = header.map((h) => h.trim().toLowerCase());
  return body.map((r) =>
    Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? '').replace(/^'(?=[=+\-@])/, '').trim()])),
  );
}
