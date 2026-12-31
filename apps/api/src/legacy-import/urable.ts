import { formatCents, parseDollarsToCents } from '@glassdesk/shared';
import { parseCsv, toCsv } from '../exports/csv';
import type { LegacyFiles } from './legacy-import';

/**
 * Turns the client's Urable export (customers.csv and jobs.csv, exactly as Urable writes them)
 * into our import template, so the normal importer does the checking and saving.
 * See docs/legacy-import.md, "Importing a Urable export".
 *
 * Decisions agreed with the client (30 Dec 2026):
 * - Urable lists the services on a job by name only, so each job gets one line carrying the
 *   job's amount (subtotal less any discount). The names go in the line's description.
 * - Every job goes to one shop (--shop), because Urable doesn't record one.
 * - Customers with the same name are merged into one; jobs of either come over to it.
 * - "Pending" payment counts as still owing, like "unpaid".
 *
 * Card numbers typed into Urable's free-text fields are removed before anything is kept.
 */

export interface UrableOptions {
  /** The shop code or name every job goes to. */
  shop: string;
}

export interface UrableConversion {
  files: LegacyFiles;
  warnings: string[];
  /** Customers folded into another with the same name. */
  mergedCustomers: number;
  /** Card numbers found and removed. */
  cardsRemoved: number;
}

type Row = Record<string, string>;
const get = (r: Row, name: string) => (r[name] ?? '').trim();

/** Makes whose name is two words, so "2019 Land Rover Defender" splits correctly. */
const TWO_WORD_MAKES = ['alfa romeo', 'aston martin', 'land rover', 'mercedes benz', 'rolls royce', 'western star', 'blue bird', 'thomas built'];

const CARD_REMOVED = '[card number removed]';

/** Luhn check: the checksum every real card number passes. */
function luhn(digits: string): boolean {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

/**
 * Removes card numbers (13–19 digits, spaces or dashes allowed) with any expiry date and security
 * code written after them. A number counts as a card if it passes the Luhn check, is grouped
 * 4-4-4-4, or has an expiry date after it; other long numbers (claim numbers) are kept.
 */
export function removeCardNumbers(text: string): { text: string; removed: number } {
  let removed = 0;
  const out = text.replace(
    /(?<![\d])(?:\d[ -]?){12,18}?\d(?![\d])(?:\s*(?:exp(?:iry|ires)?\.?:?\s*)?\d{1,2}\s*\/\s*\d{2,4})?(?:\s*(?:-+|cvv:?|cvc:?)\s*\d{3,4}(?![\d]))?/gi,
    (match) => {
      const number = /^(?:\d[ -]?){12,18}\d/.exec(match)![0];
      const digits = number.replace(/\D/g, '');
      // A mistyped card is still a card: grouped 4-4-4-4, or written with an expiry date.
      const looksLikeCard = luhn(digits) || /^\d{4}([ -])\d{4}\1\d{4}\1\d{4}$/.test(number) || match.length > number.length;
      if (!looksLikeCard) return match;
      removed++;
      return CARD_REMOVED;
    },
  );
  return { text: out, removed };
}

/** "+17804970778" → "780-497-0778". Anything else is kept as written. */
export function urablePhone(text: string): string {
  const digits = text.replace(/\D/g, '');
  const ten = digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
  return ten.length === 10 ? `${ten.slice(0, 3)}-${ten.slice(3, 6)}-${ten.slice(6)}` : text.trim();
}

/** "12/29/26, 2:57 p.m." (Urable: month first) → "2026-12-29 14:57" for the importer. */
export function urableDate(text: string): string | null {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4}),?\s*(?:(\d{1,2}):(\d{2})\s*([ap])\.?\s*m\.?)?$/i.exec(text.trim());
  if (!m) return null;
  const year = m[3]!.length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
  const pad = (n: number) => String(n).padStart(2, '0');
  const day = `${year}-${pad(Number(m[1]))}-${pad(Number(m[2]))}`;
  if (m[4] === undefined) return day;
  const hour = (Number(m[4]) % 12) + (m[6]!.toLowerCase() === 'p' ? 12 : 0);
  return `${day} ${pad(hour)}:${m[5]}`;
}

/** "Key: value, Key: value" from Urable's Custom Data, keeping commas inside values. */
function customFields(text: string): [string, string][] {
  if (!text.trim()) return [];
  return text
    .split(/,\s*(?=[A-Z][A-Za-z./ ]{0,40}:)/)
    .map((part) => {
      const i = part.indexOf(':');
      return i < 0 ? (['', part.trim()] as [string, string]) : ([part.slice(0, i).trim(), part.slice(i + 1).trim()] as [string, string]);
    });
}

/** "2026 GMC Sierra 1500" → year, make, model. Not a vehicle (no year) → null. */
export function urableVehicle(item: string): { year: string; make: string; model: string } | null {
  const m = /^((?:19|20)\d{2})\s+(.+)$/.exec(item.trim());
  if (!m) return null;
  const rest = m[2]!.trim();
  const lower = rest.toLowerCase().replace(/-/g, ' ');
  const two = TWO_WORD_MAKES.find((mk) => lower === mk || lower.startsWith(`${mk} `));
  const cut = two ? rest.split(/\s+/).slice(0, 2).join(' ').length : rest.split(/\s+/)[0]!.length;
  return { year: m[1]!, make: rest.slice(0, cut), model: rest.slice(cut).trim() };
}

const VIN = /^[A-HJ-NPR-Z0-9]{17}$/;
const splitList = (text: string) =>
  text
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

/** "Rock Chip Repair, Rock Chip Repair" → "Rock Chip Repair ×2". */
function describeServices(text: string): string {
  const counts = new Map<string, number>();
  for (const s of splitList(text)) counts.set(s, (counts.get(s) ?? 0) + 1);
  return [...counts].map(([s, n]) => (n > 1 ? `${s} ×${n}` : s)).join(', ');
}

const cents = (text: string) => {
  if (!text.trim()) return 0;
  try {
    return parseDollarsToCents(text);
  } catch {
    return NaN;
  }
};

export function convertUrable(customersCsv: string, jobsCsv: string, options: UrableOptions): UrableConversion {
  const warnings: string[] = [];
  let cardsRemoved = 0;
  const clean = (text: string) => {
    const r = removeCardNumbers(text);
    cardsRemoved += r.removed;
    return r.text;
  };

  const customerRows = parseCsv(customersCsv);
  const jobRows = parseCsv(jobsCsv);
  // parseCsv lower-cases headers.
  const need = (rows: Row[], file: string, cols: string[]) => {
    const missing = rows.length ? cols.filter((c) => !(c in rows[0]!)) : [];
    if (missing.length) throw new Error(`${file} is missing the column(s) ${missing.join(', ')}. Is this a Urable export?`);
  };
  need(customerRows, 'customers.csv', ['id', 'type', 'name', 'first name', 'last name', 'phone number', 'email']);
  need(jobRows, 'jobs.csv', ['job #', 'status', 'payment status', 'customer name', 'subtotal', 'discount amount', 'tax amount', 'total', 'amount paid', 'amount due']);

  // ───────── Customers, one per name
  interface Merged {
    ref: string;
    rows: Row[];
  }
  const byName = new Map<string, Merged>();
  const byEmail = new Map<string, Merged>();
  const byPhone = new Map<string, Merged>();
  const nameKey = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
  // Oldest first, so the customer kept is the one made first.
  const sorted = [...customerRows].sort((a, b) => (urableDate(get(a, 'created')) ?? '').localeCompare(urableDate(get(b, 'created')) ?? ''));
  for (const r of sorted) {
    const key = nameKey(get(r, 'name') || `${get(r, 'first name')} ${get(r, 'last name')}`);
    if (!key) {
      warnings.push(`Urable customer ${get(r, 'id')} has no name; left out`);
      continue;
    }
    const m = byName.get(key) ?? { ref: get(r, 'id'), rows: [] };
    m.rows.push(r);
    byName.set(key, m);
    const email = get(r, 'email').toLowerCase();
    if (email && !byEmail.has(email)) byEmail.set(email, m);
    const phone = urablePhone(get(r, 'phone number'));
    if (phone && !byPhone.has(phone)) byPhone.set(phone, m);
  }

  const customerOut: (string | null)[][] = [];
  let mergedCustomers = 0;
  for (const m of byName.values()) {
    const [first, ...others] = m.rows as [Row, ...Row[]];
    mergedCustomers += others.length;
    const pick = (name: string) => m.rows.map((r) => get(r, name)).find(Boolean) ?? '';
    const business = m.rows.some((r) => get(r, 'type').toLowerCase() === 'business');
    const name = get(first, 'name');
    let firstName = pick('first name');
    let lastName = pick('last name');
    if (lastName && nameKey(`${firstName} ${lastName}`) !== nameKey(name)) {
      // Urable's Name is what the shop sees; keep it when the two parts don't add up to it.
      firstName = name;
      lastName = '';
    }
    if (!firstName && !lastName) firstName = name;
    const phones = [...new Set(m.rows.map((r) => urablePhone(get(r, 'phone number'))).filter(Boolean))];
    const emails = [...new Set(m.rows.map((r) => get(r, 'email').toLowerCase()).filter(Boolean))];
    const notes: string[] = [];
    if (others.length) notes.push(`Also Urable customer ${others.map((r) => get(r, 'id')).join(', ')} (merged: same name).`);
    if (phones.length > 2) notes.push(`More phone numbers: ${phones.slice(2).join(', ')}`);
    if (emails.length > 1) notes.push(`Other email: ${emails.slice(1).join(', ')}`);
    const country = pick('country');
    const province = pick('state');
    customerOut.push([
      m.ref,
      business ? 'Business' : 'Retail',
      business ? name : null,
      business ? null : firstName,
      business ? null : lastName || null,
      emails[0] ?? null,
      phones[0] ?? null,
      phones[1] ?? null,
      pick('address line 1') || null,
      pick('address line 2') || null,
      pick('city') || null,
      province && (!country || country === 'CA') ? province : null,
      pick('postal code') || null,
      m.rows.some((r) => /^(true|yes)$/i.test(get(r, 'tax exempt'))) ? 'Yes' : 'No',
      clean([...notes, ...m.rows.map((r) => get(r, 'notes'))].filter(Boolean).join('\n')) || null,
    ]);
  }

  // ───────── Jobs, in the file's order so row numbers in messages match the Urable file
  const jobOut: (string | number | null)[][] = [];
  const lineOut: (string | number | null)[][] = [];
  jobRows.forEach((r, i) => {
    const number = get(r, 'job #');
    const where = `Urable job #${number || `(row ${i + 2})`}`;
    const customerName = get(r, 'customer name');
    const customer =
      byName.get(nameKey(customerName)) ??
      byEmail.get(get(r, 'customer email').toLowerCase()) ??
      byPhone.get(urablePhone(get(r, 'customer phone number')));
    if (!customer) warnings.push(`${where}: customer "${customerName}" is not in customers.csv`);

    const money = (name: string) => {
      const v = cents(get(r, name));
      if (Number.isNaN(v)) {
        warnings.push(`${where}: ${name} "${get(r, name)}" is not an amount; read as $0.00`);
        return 0;
      }
      return v;
    };
    const subtotal = money('subtotal');
    const discount = money('discount amount');
    const tax = money('tax amount');
    const total = money('total');
    const paid = money('amount paid');
    const due = money('amount due');
    const tip = money('tip');

    const urableStatus = get(r, 'status').toLowerCase();
    const payment = get(r, 'payment status').toLowerCase();
    let status: string;
    if (urableStatus === 'completed') status = due > 0 ? 'Invoiced' : 'Paid';
    else if (urableStatus === 'quote') status = 'Quote';
    else if (urableStatus === 'scheduled') status = 'Scheduled';
    else if (/^cancel/.test(urableStatus)) status = 'Cancelled';
    else if (/progress/.test(urableStatus)) status = 'In progress';
    else status = urableStatus; // the importer reports anything it doesn't know
    if (status === 'Invoiced' && payment === 'paid') warnings.push(`${where}: marked paid but ${formatCents(due)} is still due; imported as owing`);

    const created = urableDate(get(r, 'created'));
    let start = urableDate(get(r, 'start'));
    let end = urableDate(get(r, 'end'));
    if (start && !start.includes(' ')) start += ' 08:00';
    if (end && !end.includes(' ')) end += ' 17:00';
    if (start && end && end <= start) {
      warnings.push(`${where}: ends before it starts; booked for one hour`);
      end = null;
    }
    if (start && !end) {
      const d = new Date(`${start.replace(' ', 'T')}:00Z`);
      d.setUTCHours(d.getUTCHours() + 1);
      end = d.toISOString().slice(0, 16).replace('T', ' ');
    }
    if (!start) end = null;
    const completed = urableDate(get(r, 'completed'));

    // Vehicles: the first one goes on the job; any others are named in the note.
    const items = splitList(get(r, 'items'));
    const vins = splitList(get(r, 'vins').toUpperCase()).map((v) => v.replace(/[\s.-]/g, ''));
    const firstVehicle = items[0] ? urableVehicle(items[0]) : null;
    const vin = vins[0] && VIN.test(vins[0]) ? vins[0] : '';
    const plateText = get(r, 'license plates').toUpperCase();
    const plate = /^[A-Z0-9][A-Z0-9 -]{1,9}$/.test(plateText) && /\d/.test(plateText) ? plateText : '';
    const extraItems = firstVehicle ? items.slice(1) : items;

    // Custom data: P.O. on the job, the shop's own GST number dropped, the rest in the note.
    let po = '';
    const custom: string[] = [];
    for (const [key, value] of customFields(get(r, 'custom data'))) {
      if (!value) continue;
      if (/^g\.?s\.?t/i.test(key)) continue; // the shop's GST number, printed on every job
      if (/^p\.?o\b/i.test(key) && !po) po = clean(value);
      else custom.push(key ? `${key}: ${value}` : value);
    }
    if (po.includes(CARD_REMOVED)) {
      // The P.O. prints on invoices: keep the placeholder off it and say so in the note.
      po = po.replace(/\[card number removed\]\s*[/,;:-]*\s*/g, '').trim();
      custom.unshift('A card number was written with the P.O. in Urable; it was removed.');
    }
    if (po.length > 40) {
      custom.unshift(`P.O.: ${po}`);
      warnings.push(`${where}: P.O. is longer than 40 characters; kept in the note`);
      po = po.slice(0, 40);
    }

    const services = describeServices(get(r, 'line items'));
    let unitPrice = subtotal - discount;
    if (unitPrice < 0) {
      warnings.push(`${where}: discount ${formatCents(discount)} is more than the work (${formatCents(subtotal)}); line set to $0.00`);
      unitPrice = 0;
    }
    let description = services || get(r, 'title') || 'Work from the old system';
    if (discount > 0) description += ` (less ${get(r, 'adjustments') || `discount ${formatCents(discount)}`})`;
    description = clean(description);
    const longDescription = description.length > 300 ? description : '';
    if (longDescription) description = `${description.slice(0, 297)}...`;

    const notBooked = ['Quote', 'Scheduled', 'Cancelled'].includes(status);
    const details = [
      get(r, 'title') && ![services, items[0]].includes(get(r, 'title')) ? `Title: ${get(r, 'title')}` : '',
      longDescription ? `Work: ${longDescription}` : '',
      ...custom,
      extraItems.length ? `${firstVehicle ? 'Also on this job' : 'Items'}: ${extraItems.join(', ')}` : '',
      vins.length > (vin ? 1 : 0) ? `VIN(s) as written: ${get(r, 'vins')}` : '',
      get(r, 'license plates') && !plate ? `Plate as written: ${get(r, 'license plates')}` : '',
      get(r, 'stock numbers') ? `Stock #: ${get(r, 'stock numbers')}` : '',
      get(r, 'assignees') ? `Assigned to: ${get(r, 'assignees')}` : '',
      get(r, 'type').toLowerCase() === 'field'
        ? `On-site at: ${[get(r, 'address line 1'), get(r, 'address line 2'), get(r, 'city'), get(r, 'postal code')].filter(Boolean).join(', ')}`
        : '',
      get(r, 'drop off') ? `Drop-off: ${get(r, 'drop off')}` : '',
      status === 'Paid' && paid !== total ? `Paid in Urable: ${formatCents(paid)} (job total ${formatCents(total)}${tip ? `, tip ${formatCents(tip)}` : ''})` : '',
      notBooked && paid > 0 ? `Paid in Urable before the work: ${formatCents(paid)}` : '',
    ].filter(Boolean);
    const ownNote = clean(get(r, 'notes'));
    const noteText = [ownNote, details.length ? clean(`From Urable:\n${details.join('\n')}`) : ''].filter(Boolean).join('\n\n');
    if (notBooked && paid > 0) {
      warnings.push(`${where}: ${status.toLowerCase()} with ${formatCents(paid)} already paid; the amount is noted on the job`);
    }

    jobOut.push([
      number,
      get(r, 'id') || null,
      options.shop,
      customer?.ref ?? customerName,
      status,
      created,
      start,
      end,
      completed,
      firstVehicle?.year ?? null,
      firstVehicle?.make ?? null,
      firstVehicle?.model ?? null,
      vin || null,
      plate || null,
      po || null,
      noteText.slice(0, 4000) || null,
      status === 'Invoiced' ? number : null,
      status === 'Invoiced' && completed ? completed.slice(0, 10) : null,
      status === 'Invoiced' ? paid / 100 : null,
      Math.max(total, 0) / 100,
    ]);
    if (subtotal !== 0 || services) {
      lineOut.push([number, description, 'Service', 1, unitPrice / 100, tax > 0 ? 'Yes' : 'No', 5]);
    }
  });

  return {
    files: {
      customers: toCsv(
        ['Ref', 'Type', 'Company', 'First name', 'Last name', 'Email', 'Phone', 'Other phone', 'Address line 1', 'Address line 2', 'City', 'Province', 'Postal code', 'Tax exempt', 'Notes'],
        customerOut,
      ),
      jobs: toCsv(
        [
          'Job #',
          'Old system ref',
          'Shop',
          'Customer ref',
          'Status',
          'Created',
          'Booked start',
          'Booked end',
          'Completed',
          'Year',
          'Make',
          'Model',
          'VIN',
          'Plate',
          'PO number',
          'Notes',
          'Invoice #',
          'Invoice date',
          'Amount paid',
          'Total',
        ],
        jobOut,
      ),
      lines: toCsv(['Job #', 'Description', 'Type', 'Quantity', 'Unit price', 'Taxable', 'GST %'], lineOut),
    },
    warnings,
    mergedCustomers,
    cardsRemoved,
  };
}
