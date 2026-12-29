import { randomUUID } from 'node:crypto';
import { Prisma, type CustomerType, type ItemKind, type JobStatus, type PrismaClient } from '@prisma/client';
import { calculateLine, customerDisplayName, formatCents, GST_BPS, parseDisplayDate, parseDollarsToCents, sumLines } from '@glassdesk/shared';
import { AuditService, type AuditEntry } from '../audit/audit.service';
import { parseCsv, startOfDay } from '../exports/csv';
import { addressLines } from '../invoices/invoices.service';
import { SequencesService } from '../sequences/sequences.service';

/**
 * One-time import of the client's history from their old system, run as a command at switch-over
 * (see docs/legacy-import.md). Three CSV files in our template: customers, jobs and job lines.
 *
 * - Jobs keep their old numbers; the job (and invoice) counters move past the highest one.
 * - Jobs are history, with their lines, totals, status and notes.
 * - A job still unpaid at the switch ("Invoiced") also gets an invoice for its total, and a
 *   payment for any part already paid, so the balance owing carries over and can be collected.
 * - All or nothing: one transaction. A trial run does everything, then rolls it back.
 * - Nothing is queued for QuickBooks.
 */

export interface LegacyFiles {
  customers: string;
  jobs: string;
  /** Optional: jobs without lines come over with a zero total. */
  lines?: string;
}

export interface LegacyImportOptions {
  /** The owner the imported records are made by. */
  ownerEmail: string;
  /** false = trial run: everything is checked and written, then rolled back. */
  commit: boolean;
}

export interface LegacyImportReport {
  committed: boolean;
  /** Any error stops the import; nothing is saved. */
  errors: string[];
  warnings: string[];
  counts: {
    customers: number;
    vehicles: number;
    jobs: number;
    jobsByStatus: Partial<Record<JobStatus, number>>;
    lines: number;
    notes: number;
    invoices: number;
    payments: number;
  };
  owingCents: number;
}

const STATUS_WORDS: [RegExp, JobStatus][] = [
  [/^quote|^estimate/, 'QUOTE'],
  [/^scheduled|^booked|^appointment/, 'SCHEDULED'],
  [/^in progress|^in-progress|^started|^working/, 'IN_PROGRESS'],
  [/^completed?|^done|^finished/, 'COMPLETED'],
  [/^invoiced|^unpaid|^part(ly|ially)? paid|^owing/, 'INVOICED'],
  [/^paid/, 'PAID'],
  [/^cancel+ed|^void/, 'CANCELLED'],
];

const PROVINCES: Record<string, string> = {
  alberta: 'AB',
  'british columbia': 'BC',
  manitoba: 'MB',
  'new brunswick': 'NB',
  'newfoundland and labrador': 'NL',
  'nova scotia': 'NS',
  'northwest territories': 'NT',
  nunavut: 'NU',
  ontario: 'ON',
  'prince edward island': 'PE',
  quebec: 'QC',
  saskatchewan: 'SK',
  yukon: 'YT',
};

type Row = Record<string, string>;
/** The first non-empty cell among a column's accepted names. */
const col = (r: Row, ...names: string[]) => names.map((n) => r[n]).find((v) => v !== undefined && v !== '') ?? '';
const yes = (v: string) => /^(y|yes|true|1|x)$/i.test(v.trim());
const no = (v: string) => /^(n|no|false|0)$/i.test(v.trim());

interface CustomerPlan {
  id: string;
  ref: string;
  data: Omit<Prisma.CustomerCreateManyInput, 'id'>;
  vehicles: Map<string, VehiclePlan>;
}
interface VehiclePlan {
  id: string;
  data: Omit<Prisma.VehicleCreateManyInput, 'id' | 'customerId'>;
}
interface LinePlan {
  kind: ItemKind;
  code: string | null;
  description: string;
  quantity: string;
  unitPriceCents: number;
  taxable: boolean;
  taxRateBps: number;
}
interface JobPlan {
  where: string;
  id: string;
  number: number;
  legacyRef: string;
  locationId: string;
  timezone: string;
  customer: CustomerPlan;
  vehicle: VehiclePlan | null;
  status: JobStatus;
  createdAt: Date;
  scheduledStart: Date | null;
  scheduledEnd: Date | null;
  completedAt: Date | null;
  cancelledAt: Date | null;
  poNumber: string | null;
  customerGstNumber: string | null;
  note: string | null;
  lines: LinePlan[];
  /** Only for jobs still owing. */
  invoice: { number: number | null; issueDate: string; paidCents: number; paidAt: Date | null } | null;
  totalCheckCents: number | null;
}

/** "28/12/2026", "2026-12-28", optionally followed by "14:30" or "2:30 PM", in a shop's time zone. */
function parseWhen(text: string, timeZone: string): Date | null {
  const m = /^(\S+)(?:[ T]+(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap]\.?m\.?)?)?$/i.exec(text.trim());
  if (!m) return null;
  const day = /^\d{4}-\d{2}-\d{2}$/.test(m[1]!) ? m[1]! : parseDisplayDate(m[1]!);
  if (!day || Number.isNaN(Date.parse(`${day}T00:00:00Z`))) return null;
  // A date alone means midday, so it never lands on the day before in any time zone.
  let hour = m[2] === undefined ? 12 : Number(m[2]);
  const minute = m[3] === undefined ? 0 : Number(m[3]);
  const half = m[4]?.toLowerCase().replace(/\./g, '');
  if (half) {
    if (hour < 1 || hour > 12) return null;
    hour = (hour % 12) + (half === 'pm' ? 12 : 0);
  }
  if (hour > 23 || minute > 59) return null;
  return new Date(startOfDay(day, timeZone).getTime() + (hour * 60 + minute) * 60_000);
}

function dayOf(text: string): string | null {
  const t = text.trim().split(/[ T]/)[0] ?? '';
  return /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : parseDisplayDate(t);
}

const dateOnly = (day: string, plusDays = 0) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + plusDays);
  return d;
};

export async function importLegacy(
  prisma: PrismaClient,
  files: LegacyFiles,
  options: LegacyImportOptions,
): Promise<LegacyImportReport> {
  const errors: string[] = [];
  const warnings: string[] = [];
  const report = (committed: boolean, extra?: Partial<LegacyImportReport>): LegacyImportReport => ({
    committed,
    errors,
    warnings,
    counts: { customers: 0, vehicles: 0, jobs: 0, jobsByStatus: {}, lines: 0, notes: 0, invoices: 0, payments: 0 },
    owingCents: 0,
    ...extra,
  });

  // Reads below use the unscoped client: this is a one-time data migration run from the
  // command line, with no signed-in request to scope by.
  const owner = await prisma.user.findFirst({ where: { email: options.ownerEmail.toLowerCase(), deletedAt: null } });
  if (!owner || owner.role !== 'OWNER') {
    errors.push(`${options.ownerEmail} is not an owner account here`);
    return report(false);
  }
  const locations = await prisma.location.findMany({ where: { deletedAt: null } });
  const settings = await prisma.businessSettings.findUnique({ where: { id: 1 } });

  let customerRows: Row[];
  let jobRows: Row[];
  let lineRows: Row[];
  try {
    customerRows = parseCsv(files.customers);
    jobRows = parseCsv(files.jobs);
    lineRows = files.lines ? parseCsv(files.lines) : [];
  } catch (e) {
    errors.push(`Could not read the files: ${(e as Error).message}`);
    return report(false);
  }

  // ───────── Customers
  const customers = new Map<string, CustomerPlan>();
  customerRows.forEach((r, i) => {
    const where = `customers.csv row ${i + 2}`;
    const ref = col(r, 'ref', 'old system ref', 'customer ref', 'id');
    if (!ref) return errors.push(`${where}: no Ref`);
    if (customers.has(ref)) return errors.push(`${where}: Ref "${ref}" is used twice`);
    const companyName = col(r, 'company', 'company name') || null;
    const firstName = col(r, 'first name') || null;
    const lastName = col(r, 'last name') || null;
    const typeText = col(r, 'type').toLowerCase();
    let type: CustomerType;
    if (!typeText) type = companyName ? 'BUSINESS' : 'RETAIL';
    else if (/^(business|company|commercial|fleet|dealer)/.test(typeText)) type = 'BUSINESS';
    else if (/^(retail|walk|person|individual|private)/.test(typeText)) type = 'RETAIL';
    else return errors.push(`${where}: unknown Type "${col(r, 'type')}" (use Business or Retail)`);
    if (!companyName && !firstName && !lastName) return errors.push(`${where}: no company or person name`);

    let email: string | null = col(r, 'email').toLowerCase() || null;
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      warnings.push(`${where}: email "${email}" doesn't look right; left out`);
      email = null;
    }
    const provinceText = col(r, 'province');
    let province: string | null = PROVINCES[provinceText.toLowerCase()] ?? (provinceText.toUpperCase() || null);
    if (province && !Object.values(PROVINCES).includes(province)) {
      warnings.push(`${where}: province "${provinceText}" not recognised; left out`);
      province = null;
    }
    const postalText = col(r, 'postal code', 'postal').toUpperCase().replace(/\s+/g, '');
    let postalCode: string | null = postalText ? `${postalText.slice(0, 3)} ${postalText.slice(3)}` : null;
    if (postalCode && !/^[A-Z]\d[A-Z] \d[A-Z]\d$/.test(postalCode)) {
      warnings.push(`${where}: postal code "${col(r, 'postal code', 'postal')}" not recognised; left out`);
      postalCode = null;
    }
    const termsText = col(r, 'payment terms (days)', 'payment terms', 'terms');
    const terms = termsText ? Number(termsText.replace(/\D/g, '')) : null;
    if (termsText && (!Number.isInteger(terms) || terms! > 365)) return errors.push(`${where}: payment terms "${termsText}" is not a number of days`);
    for (const flag of ['po required', 'tax exempt']) {
      const v = col(r, flag);
      if (v && !yes(v) && !no(v)) warnings.push(`${where}: "${flag}" is "${v}"; read as No`);
    }

    customers.set(ref, {
      id: randomUUID(),
      ref,
      vehicles: new Map(),
      data: {
        type,
        companyName,
        firstName,
        lastName,
        displayName: customerDisplayName({ type, companyName, firstName, lastName }),
        email,
        phone: col(r, 'phone') || null,
        altPhone: col(r, 'other phone', 'alt phone', 'mobile') || null,
        addressLine1: col(r, 'address', 'address line 1') || null,
        addressLine2: col(r, 'address line 2') || null,
        city: col(r, 'city') || null,
        province,
        postalCode,
        gstNumber: col(r, 'gst number') || null,
        paymentTermsDays: terms || null,
        poRequired: yes(col(r, 'po required')),
        taxExempt: yes(col(r, 'tax exempt')),
        notes: col(r, 'notes') || null,
        legacyRef: ref,
      },
    });
  });

  // ───────── Jobs
  const jobs = new Map<number, JobPlan>();
  const onlyShop = locations.length === 1 ? locations[0] : undefined;
  jobRows.forEach((r, i) => {
    const where = `jobs.csv row ${i + 2}`;
    const numberText = col(r, 'job #', 'job number', 'number').replace(/^#/, '');
    const number = Number(numberText);
    if (!numberText || !Number.isInteger(number) || number < 1) return errors.push(`${where}: Job # "${numberText}" is not a whole number`);
    if (jobs.has(number)) return errors.push(`${where}: job #${number} appears twice`);

    const shopText = col(r, 'shop', 'location');
    const shop = shopText
      ? locations.find((l) => l.code.toLowerCase() === shopText.toLowerCase() || l.name.toLowerCase() === shopText.toLowerCase())
      : onlyShop;
    if (!shop) return errors.push(`${where}: ${shopText ? `shop "${shopText}" not found` : 'no Shop (there is more than one)'}`);

    const customerRef = col(r, 'customer ref', 'customer');
    const customer = customers.get(customerRef);
    if (!customer) return errors.push(`${where}: customer "${customerRef}" is not in customers.csv`);

    const statusText = col(r, 'status').toLowerCase();
    let status = STATUS_WORDS.find(([re]) => re.test(statusText))?.[1];
    if (!status) return errors.push(`${where}: unknown Status "${col(r, 'status')}"`);

    const tz = shop.timezone;
    const createdText = col(r, 'created', 'created date', 'date');
    const createdAt = parseWhen(createdText, tz);
    if (!createdAt) return errors.push(`${where}: Created "${createdText}" is not a date (use DD/MM/YYYY)`);
    const when = (name: string) => {
      const t = col(r, name);
      if (!t) return null;
      const d = parseWhen(t, tz);
      if (!d) errors.push(`${where}: ${name} "${t}" is not a date (use DD/MM/YYYY HH:MM)`);
      return d;
    };
    const scheduledStart = when('booked start');
    const scheduledEnd = when('booked end');
    if (!!scheduledStart !== !!scheduledEnd) errors.push(`${where}: give both Booked start and Booked end, or neither`);
    if (scheduledStart && scheduledEnd && scheduledEnd <= scheduledStart) errors.push(`${where}: Booked end is before Booked start`);
    if (status === 'SCHEDULED' && !scheduledStart) {
      warnings.push(`${where}: job #${number} is Scheduled with no booking time; imported as a quote`);
      status = 'QUOTE';
    }
    const done = ['COMPLETED', 'INVOICED', 'PAID'].includes(status);
    const completedAt = when('completed') ?? (done ? createdAt : null);

    // The vehicle: one per customer, matched by VIN, then plate, then year/make/model.
    let vehicle: VehiclePlan | null = null;
    const make = col(r, 'make') || null;
    const model = col(r, 'model') || null;
    const plate = col(r, 'plate', 'licence plate', 'license plate').toUpperCase() || null;
    let vin: string | null = col(r, 'vin').replace(/[\s-]/g, '').toUpperCase() || null;
    let vehicleNote: string | null = null;
    if (vin && !/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)) {
      warnings.push(`${where}: VIN "${vin}" is not 17 valid characters; kept in the vehicle's notes`);
      vehicleNote = `VIN from the old system: ${vin}`;
      vin = null;
    }
    const yearText = col(r, 'year');
    const year = yearText && /^\d{4}$/.test(yearText) ? Number(yearText) : null;
    if (yearText && !year) warnings.push(`${where}: year "${yearText}" left out`);
    if (make || model || vin || plate) {
      const key = vin ?? (plate ? `plate:${plate}` : `ymm:${year}|${make}|${model}`.toLowerCase());
      vehicle = customer.vehicles.get(key) ?? {
        id: randomUUID(),
        data: { year, make, model, trim: col(r, 'trim') || null, vin, licensePlate: plate, colour: col(r, 'colour', 'color') || null, notes: vehicleNote },
      };
      customer.vehicles.set(key, vehicle);
    }

    let invoice: JobPlan['invoice'] = null;
    if (status === 'INVOICED') {
      const paidText = col(r, 'amount paid', 'paid');
      let paidCents = 0;
      try {
        paidCents = paidText ? parseDollarsToCents(paidText) : 0;
      } catch {
        errors.push(`${where}: Amount paid "${paidText}" is not an amount`);
      }
      const invoiceText = col(r, 'invoice #', 'invoice number').replace(/^#/, '');
      const invoiceNumber = invoiceText ? Number(invoiceText) : null;
      if (invoiceText && (!Number.isInteger(invoiceNumber) || invoiceNumber! < 1)) errors.push(`${where}: Invoice # "${invoiceText}" is not a whole number`);
      const issueText = col(r, 'invoice date');
      const issueDate = issueText ? dayOf(issueText) : completedAt ? dayOf(new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(completedAt)) : null;
      if (!issueDate) errors.push(`${where}: Invoice date "${issueText}" is not a date`);
      const paidAtText = col(r, 'paid date');
      const paidAt = paidAtText ? parseWhen(paidAtText, tz) : null;
      if (paidAtText && !paidAt) errors.push(`${where}: Paid date "${paidAtText}" is not a date`);
      invoice = { number: invoiceNumber, issueDate: issueDate ?? '', paidCents, paidAt };
    }

    const totalText = col(r, 'total');
    let totalCheckCents: number | null = null;
    try {
      totalCheckCents = totalText ? parseDollarsToCents(totalText) : null;
    } catch {
      warnings.push(`${where}: Total "${totalText}" is not an amount; not checked`);
    }

    jobs.set(number, {
      where,
      id: randomUUID(),
      number,
      legacyRef: col(r, 'old system ref', 'ref') || String(number),
      locationId: shop.id,
      timezone: tz,
      customer,
      vehicle,
      status,
      createdAt,
      scheduledStart,
      scheduledEnd,
      completedAt: done ? completedAt : null,
      cancelledAt: status === 'CANCELLED' ? createdAt : null,
      poNumber: col(r, 'po number', 'po') || null,
      customerGstNumber: col(r, 'customer gst number') || null,
      note: col(r, 'notes') || null,
      lines: [],
      invoice,
      totalCheckCents,
    });
  });

  // ───────── Lines
  lineRows.forEach((r, i) => {
    const where = `job-lines.csv row ${i + 2}`;
    const number = Number(col(r, 'job #', 'job number').replace(/^#/, ''));
    const job = jobs.get(number);
    if (!job) return errors.push(`${where}: job #${col(r, 'job #', 'job number')} is not in jobs.csv`);
    const description = col(r, 'description', 'item');
    if (!description) return errors.push(`${where}: no Description`);
    const kindText = col(r, 'type', 'kind').toLowerCase();
    const kind: ItemKind = /^(part|glass|product)/.test(kindText) ? 'PART' : 'SERVICE';
    if (kindText && !/^(part|glass|product|service|labou?r)/.test(kindText)) warnings.push(`${where}: Type "${kindText}" read as Service`);
    const quantity = col(r, 'quantity', 'qty') || '1';
    const priceText = col(r, 'unit price', 'price');
    const taxableText = col(r, 'taxable');
    const rateText = col(r, 'gst %', 'tax %');
    const rate = rateText ? Number(rateText.replace('%', '')) : GST_BPS / 100;
    if (!Number.isFinite(rate) || rate < 0 || rate > 100) return errors.push(`${where}: GST % "${rateText}" is not a rate`);
    let line: LinePlan;
    try {
      line = {
        kind,
        code: col(r, 'code', 'part number') || null,
        description,
        quantity,
        unitPriceCents: parseDollarsToCents(priceText || '0'),
        taxable: taxableText ? !no(taxableText) : true,
        taxRateBps: Math.round(rate * 100),
      };
      calculateLine(line);
    } catch (e) {
      return errors.push(`${where}: ${(e as Error).message}`);
    }
    job.lines.push(line);
  });

  // ───────── Totals and balances
  for (const job of jobs.values()) {
    const total = sumLines(job.lines.map(calculateLine)).totalCents;
    if (job.totalCheckCents !== null && job.totalCheckCents !== total) {
      warnings.push(`${job.where}: job #${job.number} totals ${formatCents(total)} from its lines, but the file says ${formatCents(job.totalCheckCents)}`);
    }
    if (!job.lines.length && !['QUOTE', 'CANCELLED'].includes(job.status)) warnings.push(`${job.where}: job #${job.number} has no lines; its total is $0.00`);
    if (job.invoice) {
      if (total <= 0) errors.push(`${job.where}: job #${job.number} is Invoiced but its total is ${formatCents(total)}`);
      else if (job.invoice.paidCents > total) errors.push(`${job.where}: job #${job.number} was paid ${formatCents(job.invoice.paidCents)}, more than its total ${formatCents(total)}`);
      else if (job.invoice.paidCents === total) {
        warnings.push(`${job.where}: job #${job.number} is Invoiced but fully paid; imported as Paid`);
        job.status = 'PAID';
        job.invoice = null;
      } else if (job.invoice.paidCents < 0) errors.push(`${job.where}: Amount paid is negative`);
    }
  }

  // ───────── Clashes with what is already here
  const numbers = [...jobs.keys()];
  const taken = await prisma.job.findMany({ where: { number: { in: numbers } }, select: { number: true } });
  if (taken.length) errors.push(`Job numbers already used here: ${taken.map((t) => `#${t.number}`).slice(0, 20).join(', ')}${taken.length > 20 ? '…' : ''}`);
  const invoiceNumbers = [...jobs.values()].map((j) => j.invoice?.number).filter((n): n is number => !!n);
  if (new Set(invoiceNumbers).size !== invoiceNumbers.length) errors.push('An Invoice # appears on more than one job');
  const takenInvoices = await prisma.invoice.findMany({ where: { number: { in: invoiceNumbers } }, select: { number: true } });
  if (takenInvoices.length) errors.push(`Invoice numbers already used here: ${takenInvoices.map((t) => `#${t.number}`).join(', ')}`);
  const already = await prisma.customer.count({ where: { legacyRef: { in: [...customers.keys()] } } });
  if (already) errors.push(`${already} of these customers were imported before (same Ref); this import has already been run`);

  if (errors.length) return report(false);

  // ───────── Write
  const audit = new AuditService();
  const sequences = new SequencesService();
  const counts: LegacyImportReport['counts'] = { customers: 0, vehicles: 0, jobs: 0, jobsByStatus: {}, lines: 0, notes: 0, invoices: 0, payments: 0 };
  let owingCents = 0;
  const by = { userId: owner.id, actingUserId: null };
  class TrialRun extends Error {}

  try {
    await prisma.$transaction(
      async (tx) => {
        const entries: AuditEntry[] = [];
        const customerList = [...customers.values()];
        await tx.customer.createMany({ data: customerList.map((c) => ({ id: c.id, ...c.data })) });
        counts.customers = customerList.length;
        for (const c of customerList) entries.push({ entityType: 'Customer', entityId: c.id, action: 'import', after: c.data, locationId: null, ...by });

        const vehicles = customerList.flatMap((c) => [...c.vehicles.values()].map((v) => ({ id: v.id, customerId: c.id, ...v.data })));
        await tx.vehicle.createMany({ data: vehicles });
        counts.vehicles = vehicles.length;

        const jobList = [...jobs.values()];
        const jobData = jobList.map((j) => {
          const totals = sumLines(j.lines.map(calculateLine));
          return {
            id: j.id,
            number: j.number,
            locationId: j.locationId,
            customerId: j.customer.id,
            vehicleId: j.vehicle?.id ?? null,
            status: j.status,
            poNumber: j.poNumber,
            customerGstNumber: j.customerGstNumber,
            scheduledStart: j.scheduledStart,
            scheduledEnd: j.scheduledEnd,
            completedAt: j.completedAt,
            cancelledAt: j.cancelledAt,
            cancelReason: j.cancelledAt ? 'Cancelled in the old system' : null,
            ...totals,
            createdById: owner.id,
            legacyRef: j.legacyRef,
            createdAt: j.createdAt,
          };
        });
        await tx.job.createMany({ data: jobData });
        counts.jobs = jobList.length;
        for (const j of jobData) {
          counts.jobsByStatus[j.status] = (counts.jobsByStatus[j.status] ?? 0) + 1;
          entries.push({ entityType: 'Job', entityId: j.id, action: 'import', after: j, locationId: j.locationId, ...by });
        }

        const lines = jobList.flatMap((j) =>
          j.lines.map((l, i) => ({ jobId: j.id, sortOrder: i, ...l, quantity: new Prisma.Decimal(l.quantity), taxCode: l.taxable ? 'GST' : null, ...calculateLine(l) })),
        );
        await tx.jobLine.createMany({ data: lines });
        counts.lines = lines.length;

        const notes = jobList.filter((j) => j.note).map((j) => ({ jobId: j.id, authorId: owner.id, body: j.note!, createdAt: j.createdAt }));
        await tx.jobNote.createMany({ data: notes });
        counts.notes = notes.length;
        await tx.jobStatusChange.createMany({
          data: jobList.map((j) => ({ jobId: j.id, fromStatus: null, toStatus: j.status, reason: 'Imported from the old system', changedById: owner.id, changedAt: j.createdAt })),
        });

        // Counters move past the old numbers, so new jobs and invoices never reuse one.
        // Raw SQL: number_sequences is system-only (see SequencesService).
        const bump = (key: string, max: number) =>
          tx.$executeRaw`UPDATE number_sequences SET next_value = GREATEST(next_value, ${max + 1}) WHERE key = ${key}`;
        await bump('job', Math.max(...numbers));
        if (invoiceNumbers.length) await bump('invoice', Math.max(...invoiceNumbers));

        // Jobs still owing: an invoice for the job, and a payment for what was already paid.
        for (const j of jobList.filter((x) => x.invoice)) {
          const inv = j.invoice!;
          const c = j.customer.data;
          const v = j.vehicle?.data;
          const amounts = j.lines.map(calculateLine);
          const totals = sumLines(amounts);
          const number = inv.number ?? (await sequences.next(tx, 'invoice'));
          const invoice = await tx.invoice.create({
            data: {
              number,
              locationId: j.locationId,
              jobId: j.id,
              customerId: j.customer.id,
              status: inv.paidCents > 0 ? 'PARTIALLY_PAID' : 'ISSUED',
              issueDate: dateOnly(inv.issueDate),
              dueDate: dateOnly(inv.issueDate, c.paymentTermsDays ?? 0),
              poNumber: j.poNumber,
              customerGstNumber: j.customerGstNumber ?? c.gstNumber ?? null,
              businessGstNumber: settings?.gstNumber ?? null,
              billToName: c.displayName,
              billToAddress:
                addressLines({
                  addressLine1: c.addressLine1 ?? null,
                  addressLine2: c.addressLine2 ?? null,
                  city: c.city ?? null,
                  province: c.province ?? null,
                  postalCode: c.postalCode ?? null,
                }).join('\n') || null,
              billToEmail: c.email ?? null,
              vehicleDescription: v ? [v.year, v.make, v.model].filter(Boolean).join(' ') || null : null,
              vin: v?.vin ?? null,
              notes: `Carried over from the old system (job #${j.number}).`,
              ...totals,
              amountPaidCents: inv.paidCents,
              createdById: owner.id,
              createdAt: startOfDay(inv.issueDate, j.timezone),
              lines: {
                create: j.lines.map((l, i) => ({
                  sortOrder: i,
                  ...l,
                  quantity: new Prisma.Decimal(l.quantity),
                  taxCode: l.taxable ? 'GST' : null,
                  ...amounts[i]!,
                })),
              },
            },
          });
          counts.invoices += 1;
          owingCents += totals.totalCents - inv.paidCents;
          entries.push({ entityType: 'Invoice', entityId: invoice.id, action: 'import', after: invoice, locationId: j.locationId, ...by });
          if (inv.paidCents > 0) {
            const payment = await tx.payment.create({
              data: {
                locationId: j.locationId,
                customerId: j.customer.id,
                method: 'OTHER',
                amountCents: inv.paidCents,
                receivedAt: inv.paidAt ?? startOfDay(inv.issueDate, j.timezone),
                reference: 'Old system',
                notes: `Paid in the old system towards job #${j.number}.`,
                recordedById: owner.id,
                allocations: { create: { invoiceId: invoice.id, amountCents: inv.paidCents } },
              },
            });
            counts.payments += 1;
            entries.push({ entityType: 'Payment', entityId: payment.id, action: 'import', after: payment, locationId: j.locationId, ...by });
          }
        }

        entries.push({ entityType: 'Import', entityId: randomUUID(), action: 'legacy_import', after: { ...counts, owingCents, warnings: warnings.length }, locationId: null, ...by });
        await audit.recordMany(tx, entries);
        if (!options.commit) throw new TrialRun();
      },
      { timeout: 15 * 60_000, maxWait: 60_000 },
    );
  } catch (e) {
    if (e instanceof TrialRun) return report(false, { counts, owingCents });
    throw e;
  }
  return report(true, { counts, owingCents });
}
