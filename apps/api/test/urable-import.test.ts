import type { INestApplication } from '@nestjs/common';
import type { PrismaClient } from '@prisma/client';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { importLegacy } from '../src/legacy-import/legacy-import';
import { convertUrable, removeCardNumbers, urableDate, urablePhone, urableVehicle } from '../src/legacy-import/urable';
import type { PrismaService } from '../src/prisma/prisma.service';
import { EMAILS, seedFixtures, type Fixtures } from './fixtures';
import { albertaTime, createApp, loginAs } from './helpers';

let app: INestApplication;
let prisma: PrismaService;
let db: PrismaClient;
let fx: Fixtures;

beforeAll(async () => {
  ({ app, prisma } = await createApp());
  db = prisma.system;
});
beforeEach(async () => {
  fx = await seedFixtures(prisma.system);
});
afterAll(async () => {
  await app.close();
});

/** A row in Urable's own layout; every cell quoted, as Urable writes it. */
const row = (cells: string[]) => cells.map((c) => `"${c.replace(/"/g, '""')}"`).join(',');

const CUSTOMER_HEADERS = ['ID', 'Type', 'Status', 'First Name', 'Last Name', 'Name', 'Address Line 1', 'Address Line 2', 'City', 'State', 'Postal Code', 'Country', 'Phone Number', 'Email', 'Notes', 'Tax Exempt', 'Created'];
const JOB_HEADERS = ['ID', 'Job #', 'Type', 'Status', 'Title', 'Payment Status', 'Customer Name', 'Customer Email', 'Customer Phone Number', 'Drop off', 'Start', 'End', 'Completed', 'Assignees', 'Items', 'VINs', 'License Plates', 'Stock Numbers', 'Line Items', 'Subtotal', 'Tax Rate', 'Tax Amount', 'Non Taxable Amount', 'Discount Amount', 'Adjustments', 'Total', 'Amount Paid', 'Amount Due', 'Tip', 'Address Line 1', 'Address Line 2', 'City', 'State', 'Postal Code', 'Country', 'Custom Data', 'Notes', 'Created'];

type Cells = Record<string, string>;
const customer = (c: Cells) => row(CUSTOMER_HEADERS.map((h) => c[h] ?? ''));
const job = (c: Cells) =>
  row(JOB_HEADERS.map((h) => c[h] ?? ({ Type: 'shop', 'Tax Rate': '5%', 'Discount Amount': '$0.00', Tip: '$0.00', 'Custom Data': 'G.S.T. Number: 123456789 RT0001' } as Cells)[h] ?? ''));

/** A fleet that's in Urable twice under one name, a walk-in, and four jobs. All made up. */
function urableFiles() {
  const customers = [
    CUSTOMER_HEADERS.map((h) => `"${h}"`).join(','),
    customer({ ID: 'u-fleet-b', Type: 'business', 'First Name': 'Prairie Haulage', Name: 'Prairie Haulage', 'Phone Number': '+17805550199', Created: '3/2/26, 9:00 a.m.' }),
    customer({ ID: 'u-fleet-a', Type: 'business', 'First Name': 'Prairie Haulage', Name: 'Prairie Haulage', 'Phone Number': '+17805550101', Email: 'ap@prairie.example', Created: '1/15/26, 9:00 a.m.' }),
    customer({ ID: 'u-dana', Type: 'person', 'First Name': 'Dana', 'Last Name': 'Whyte', Name: 'Dana Whyte', 'Phone Number': '+17805550102', City: 'Leduc', State: 'AB', 'Postal Code': 't9e 7n5', Country: 'CA', Created: '2/1/26, 10:00 a.m.' }),
  ].join('\r\n');
  const jobs = [
    JOB_HEADERS.map((h) => `"${h}"`).join(','),
    // Done and paid, with a discount and a card number typed into the P.O.
    job({
      ID: 'j1', 'Job #': '1500', Status: 'completed', Title: '2023 Ford F-150', 'Payment Status': 'paid', 'Customer Name': 'Prairie Haulage',
      Start: '11/3/26, 8:30 a.m.', End: '11/3/26, 10:30 a.m.', Completed: '11/3/26, 10:45 a.m.', Created: '11/2/26, 2:15 p.m.',
      Items: '2023 Ford F-150', VINs: '1FTFW1E50PFA00001', 'Line Items': 'Windshield Replacement, Rock Chip Repair, Rock Chip Repair',
      Subtotal: '$400.00', 'Discount Amount': '$40.00', 'Non Taxable Amount': '$40.00', Adjustments: 'Flyer (10%): $40.00', 'Tax Amount': '$18.00', Total: '$378.00', 'Amount Paid': '$378.00', 'Amount Due': '$0.00',
      'Custom Data': 'G.S.T. Number: 123456789 RT0001, P.O./S.N.: 4111 1111 1111 1111 09/29 --123 / PO 7788',
      Assignees: 'Tech One',
    }),
    // Done, part paid, payment "pending": still owing. Two vehicles; the second goes in the note.
    job({
      ID: 'j2', 'Job #': '1501', Status: 'completed', Title: 'Fleet units', 'Payment Status': 'pending', 'Customer Name': 'Prairie Haulage',
      Completed: '12/10/26, 4:00 p.m.', Created: '12/9/26, 9:00 a.m.', Items: '2021 Western Star 4900, 2019 Land Rover Defender',
      'Line Items': 'Windshield Replacement', Subtotal: '$600.00', 'Tax Amount': '$30.00', Total: '$630.00', 'Amount Paid': '$100.00', 'Amount Due': '$530.00',
      Notes: 'Unit 12. Card on file 4000 1234 5678 9010 exp 09/29',
    }),
    // Booked for later.
    job({
      ID: 'j3', 'Job #': '1502', Status: 'scheduled', 'Payment Status': 'unpaid', 'Customer Name': 'dana whyte',
      Start: '1/15/27, 10:00 a.m.', End: '1/15/27, 11:30 a.m.', Created: '12/1/26, 11:00 a.m.',
      Items: 'Urethane', 'Line Items': 'Rock Chip Repair', Subtotal: '$35.00', 'Tax Amount': '$1.75', Total: '$36.75', 'Amount Paid': '$0.00', 'Amount Due': '$36.75',
    }),
    // Cancelled, with a negative total (discount larger than the work).
    job({
      ID: 'j4', 'Job #': '1503', Status: 'canceled', 'Payment Status': 'unpaid', 'Customer Name': 'Dana Whyte', Created: '12/2/26, 1:00 p.m.',
      'Line Items': 'Rock Chip Repair', Subtotal: '$35.00', 'Discount Amount': '$36.75', Adjustments: 'Free chip: $36.75', 'Tax Amount': '$0.00', Total: '-$1.75', 'Amount Paid': '$0.00', 'Amount Due': '$0.00',
    }),
  ].join('\r\n');
  return { customers, jobs };
}

describe('reading a Urable export', () => {
  it('reads Urable dates (month first), phones and vehicles', () => {
    expect(urableDate('12/29/26, 2:57 p.m.')).toBe('2026-12-29 14:57');
    expect(urableDate('1/5/26, 12:05 a.m.')).toBe('2026-01-05 00:05');
    expect(urableDate('1/5/26, 12:05 p.m.')).toBe('2026-01-05 12:05');
    expect(urableDate('not a date')).toBeNull();
    expect(urablePhone('+17805550101')).toBe('780-555-0101');
    expect(urablePhone('ext 22')).toBe('ext 22');
    expect(urableVehicle('2026 GMC Sierra 1500')).toEqual({ year: '2026', make: 'GMC', model: 'Sierra 1500' });
    expect(urableVehicle('2019 Land Rover Defender')).toEqual({ year: '2019', make: 'Land Rover', model: 'Defender' });
    expect(urableVehicle('Urethane')).toBeNull();
  });

  it('removes card numbers, with their expiry and security code, and keeps other long numbers', () => {
    expect(removeCardNumbers('PO: 4111 1111 1111 1111 09/29 --123 / PO 7788')).toEqual({ text: 'PO: [card number removed] / PO 7788', removed: 1 });
    // Fails the checksum, but grouped like a card, or followed by an expiry: still removed.
    expect(removeCardNumbers('4000 1234 5678 9010').removed).toBe(1);
    expect(removeCardNumbers('card 4000123456789011 exp 09/29').text).toBe('card [card number removed]');
    expect(removeCardNumbers('Claim 12345678901234 and VIN 1FTFW1E50PFA00001').removed).toBe(0);
  });

  it('turns the export into our template: merged customers, one line per job, owing jobs invoiced', () => {
    const u = convertUrable(urableFiles().customers, urableFiles().jobs, { shop: 'AAA' });
    expect(u.mergedCustomers).toBe(1);
    expect(u.cardsRemoved).toBe(2);
    expect(u.files.customers + u.files.jobs + u.files.lines).not.toMatch(/4111|4000 ?1234|G\.S\.T/);
    expect(u.files.lines).toContain('Windshield Replacement, Rock Chip Repair ×2 (less Flyer (10%): $40.00)');
    expect(u.warnings).toEqual(['Urable job #1503: discount $36.75 is more than the work ($35.00); line set to $0.00']);
  });

  it('imports it: every job in the chosen shop, history kept, balances owing carried over', async () => {
    const { customers, jobs } = urableFiles();
    const u = convertUrable(customers, jobs, { shop: 'AAA' });
    const r = await importLegacy(db, u.files, { ownerEmail: EMAILS.owner, commit: true });
    expect(r.errors).toEqual([]);
    expect(r.warnings).toEqual([]);
    expect(r.counts).toMatchObject({ customers: 2, jobs: 4, lines: 4, invoices: 1, payments: 1 });
    expect(r.owingCents).toBe(53_000);

    // The fleet: one customer, kept under the older Urable record, with both phone numbers.
    const fleet = await db.customer.findFirstOrThrow({ where: { legacyRef: 'u-fleet-a' }, include: { jobs: true } });
    expect(fleet).toMatchObject({ type: 'BUSINESS', companyName: 'Prairie Haulage', phone: '780-555-0101', altPhone: '780-555-0199', email: 'ap@prairie.example' });
    expect(fleet.notes).toContain('u-fleet-b');
    expect(fleet.jobs).toHaveLength(2);
    expect(await db.customer.count({ where: { legacyRef: 'u-fleet-b' } })).toBe(0);
    const dana = await db.customer.findFirstOrThrow({ where: { legacyRef: 'u-dana' } });
    expect(dana).toMatchObject({ type: 'RETAIL', firstName: 'Dana', lastName: 'Whyte', province: 'AB', postalCode: 'T9E 7N5' });

    const shop = await db.location.findFirstOrThrow({ where: { code: 'AAA' } });
    const all = await db.job.findMany({ orderBy: { number: 'asc' }, where: { number: { gte: 1500 } }, include: { lines: true, notes: true, vehicle: true, invoices: true } });
    expect(all.map((j) => [j.number, j.status, j.locationId === shop.id])).toEqual([
      [1500, 'PAID', true],
      [1501, 'INVOICED', true],
      [1502, 'SCHEDULED', true],
      [1503, 'CANCELLED', true],
    ]);
    const [paid, owing, booked, cancelled] = all as [(typeof all)[number], (typeof all)[number], (typeof all)[number], (typeof all)[number]];

    // Paid: the discount comes off the line before GST, as in Urable.
    expect(paid).toMatchObject({ subtotalCents: 36_000, taxCents: 1_800, totalCents: 37_800, poNumber: 'PO 7788', legacyRef: 'j1' });
    expect(paid.vehicle).toMatchObject({ year: 2023, make: 'Ford', model: 'F-150', vin: '1FTFW1E50PFA00001' });
    expect(paid.scheduledStart).toEqual(albertaTime('2026-11-03', '08:30'));
    expect(paid.completedAt).toEqual(albertaTime('2026-11-03', '10:45'));
    expect(paid.notes[0]!.body).toContain('A card number was written with the P.O. in Urable; it was removed.');
    expect(paid.notes[0]!.body).toContain('Assigned to: Tech One');

    // Owing: an invoice under the job's number, with what was paid already.
    expect(owing.invoices[0]).toMatchObject({ number: 1501, totalCents: 63_000, amountPaidCents: 10_000, status: 'PARTIALLY_PAID' });
    expect(owing.vehicle).toMatchObject({ year: 2021, make: 'Western Star', model: '4900' });
    expect(owing.notes[0]!.body).toContain('Unit 12. Card on file [card number removed]');
    expect(owing.notes[0]!.body).toContain('Also on this job: 2019 Land Rover Defender');

    expect(booked.scheduledStart).toEqual(albertaTime('2027-01-15', '10:00'));
    expect(booked.vehicle).toBeNull();
    expect(booked.notes[0]!.body).toContain('Items: Urethane');
    expect(cancelled.totalCents).toBe(0);

    // Counters move past Urable's numbers.
    const seq = await db.numberSequence.findMany({ where: { key: { in: ['job', 'invoice'] } } });
    expect(Object.fromEntries(seq.map((s) => [s.key, s.nextValue]))).toEqual({ job: 1504, invoice: 1502 });

    // Nothing card-like anywhere in what was saved.
    const saved = JSON.stringify(await db.jobNote.findMany()) + JSON.stringify(await db.job.findMany()) + JSON.stringify(await db.auditLog.findMany({ select: { before: true, after: true } }));
    expect(saved).not.toMatch(/4111 1111|4000 1234/);
  });

  it('refuses a file that is not a Urable export', () => {
    expect(() => convertUrable('Ref,Type\r\nC1,Retail', 'Job #,Status\r\n1,Paid', { shop: 'AAA' })).toThrow(/Is this a Urable export\?/);
  });
});

describe('importing from Settings (owner only)', () => {
  const upload = async (email: string, fields: Record<string, string>, withFiles = true) => {
    const c = await loginAs(app, email);
    const { customers, jobs } = urableFiles();
    let req = c.agent.post('/imports/legacy').set('x-glassdesk-client', 'test');
    for (const [k, v] of Object.entries(fields)) req = req.field(k, v);
    if (withFiles) req = req.attach('customers', Buffer.from(customers), 'customers.csv').attach('jobs', Buffer.from(jobs), 'jobs.csv');
    return req;
  };

  it('checks the files without saving, then imports them', async () => {
    const check = await upload(EMAILS.owner, { format: 'URABLE', locationId: fx.locA });
    expect(check.status).toBe(200);
    expect(check.body).toMatchObject({ committed: false, errors: [], mergedCustomers: 1, cardsRemoved: 2, owingCents: 53_000, counts: { customers: 2, jobs: 4 } });
    expect(check.body.warnings).toEqual(['Urable job #1503: discount $36.75 is more than the work ($35.00); line set to $0.00']);
    expect(await db.job.count({ where: { number: { gte: 1500 } } })).toBe(0);

    const save = await upload(EMAILS.owner, { format: 'URABLE', locationId: fx.locA, commit: 'true' });
    expect(save.body).toMatchObject({ committed: true, errors: [] });
    expect(await db.job.count({ where: { number: { gte: 1500 }, locationId: fx.locA } })).toBe(4);
    expect(await db.auditLog.count({ where: { action: 'import', userId: fx.owner } })).toBeGreaterThan(0);

    // Once only.
    const again = await upload(EMAILS.owner, { format: 'URABLE', locationId: fx.locA });
    expect(again.body.errors).toContainEqual(expect.stringMatching(/already been run/));
  });

  it('needs the owner, both files, and a shop for Urable', async () => {
    expect((await upload(EMAILS.managerA, { format: 'URABLE', locationId: fx.locA })).status).toBe(403);
    const noShop = await upload(EMAILS.owner, { format: 'URABLE' });
    expect(noShop.status).toBe(400);
    const noFiles = await upload(EMAILS.owner, { format: 'URABLE', locationId: fx.locA }, false);
    expect(noFiles.body.message).toBe('Choose the customers file and the jobs file');
    const wrongFiles = await upload(EMAILS.owner, { format: 'TEMPLATE' });
    expect(wrongFiles.status).toBe(200);
    expect(wrongFiles.body.errors.length).toBeGreaterThan(0);
    expect(await db.job.count({ where: { number: { gte: 1500 } } })).toBe(0);
  });
});
