import type { INestApplication } from '@nestjs/common';
import type { PrismaClient } from '@prisma/client';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { importLegacy, type LegacyFiles } from '../src/legacy-import/legacy-import';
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

const csv = (...rows: string[]) => rows.join('\r\n');

/** A small history: a dealership with two jobs on one truck, and a walk-in. Shop codes are AAA and BBB. */
function files(): LegacyFiles {
  return {
    customers: csv(
      'Ref,Type,Company,First name,Last name,Email,Phone,Address,City,Province,Postal code,Payment terms (days),PO required',
      'C1,Business,Prairie Motors,,,AP@PRAIRIE.EXAMPLE,780-555-0101,1 Main St,Nisku,Alberta,t9e7n5,30,yes',
      'C2,,,Dana,Whyte,,780-555-0102,,,,,,',
    ),
    jobs: csv(
      'Job #,Shop,Customer ref,Status,Created,Booked start,Booked end,Completed,Year,Make,Model,VIN,Plate,PO number,Notes,Invoice #,Invoice date,Amount paid,Paid date,Total',
      '1500,AAA,C1,Paid,03/11/2026,,,04/11/2026,2020,Ford,F-150,1FTEW1E50LFA00001,ABC 123,PO-9,Customer waited,,,,,$367.50',
      '1501,AAA,C1,Invoiced,20/11/2026,,,20/11/2026,2020,Ford,F-150,1ftew1e50lfa00001,,PO-10,,880,21/11/2026,$100.00,25/11/2026,',
      '1502,BBB,C2,Scheduled,2026-12-01,15/01/2027 10:00,15/01/2027 11:30,,2018,Honda,Civic,,,,"Chip, driver side",,,,,',
      '1503,BBB,C2,Quote,01/12/2026,,,,,,,,,,,,,,,',
    ),
    lines: csv(
      'Job #,Type,Code,Description,Quantity,Unit price,Taxable,GST %',
      '1500,Part,DW1234,Windshield,1,300.00,yes,5',
      '1500,Service,,Install,1,$50.00,yes,',
      '1501,Service,,Rock chip repair,2,35.00,yes,5',
      '1501,Service,,Crack stop,1,50,no,',
      '1502,Service,,Rock chip repair,1,35,,',
    ),
  };
}

const run = (f: LegacyFiles, commit = true, ownerEmail: string = EMAILS.owner) => importLegacy(db, f, { ownerEmail, commit });

describe('import from the old system', () => {
  it('checks everything in a trial run and saves nothing', async () => {
    const r = await run(files(), false);
    expect(r.errors).toEqual([]);
    expect(r.committed).toBe(false);
    expect(r.counts).toMatchObject({ customers: 2, vehicles: 2, jobs: 4, lines: 5, notes: 2, invoices: 1, payments: 1 });
    expect(r.owingCents).toBe(12_350 - 10_000);
    expect(await db.customer.count({ where: { legacyRef: { not: null } } })).toBe(0);
    expect(await db.job.count()).toBe(2);
    expect(await db.auditLog.count({ where: { action: 'import' } })).toBe(0);
  });

  it('brings over customers, vehicles and jobs with their old numbers, and the balance still owing', async () => {
    const r = await run(files());
    expect(r.errors).toEqual([]);
    expect(r.committed).toBe(true);

    const dealer = await db.customer.findFirstOrThrow({ where: { legacyRef: 'C1' }, include: { vehicles: true } });
    expect(dealer).toMatchObject({
      type: 'BUSINESS',
      displayName: 'Prairie Motors',
      email: 'ap@prairie.example',
      province: 'AB',
      postalCode: 'T9E 7N5',
      paymentTermsDays: 30,
      poRequired: true,
    });
    // Both jobs were on the same truck: one vehicle, matched by VIN.
    expect(dealer.vehicles).toHaveLength(1);
    expect(dealer.vehicles[0]).toMatchObject({ vin: '1FTEW1E50LFA00001', licensePlate: 'ABC 123' });
    const walkIn = await db.customer.findFirstOrThrow({ where: { legacyRef: 'C2' } });
    expect(walkIn).toMatchObject({ type: 'RETAIL', displayName: 'Dana Whyte' });

    const paid = await db.job.findUniqueOrThrow({ where: { number: 1500 }, include: { lines: { orderBy: { sortOrder: 'asc' } }, notes: true, statusChanges: true } });
    expect(paid).toMatchObject({ status: 'PAID', locationId: fx.locA, poNumber: 'PO-9', subtotalCents: 35_000, taxCents: 1_750, totalCents: 36_750, legacyRef: '1500' });
    expect(paid.lines.map((l) => [l.kind, l.code, l.lineTaxCents])).toEqual([
      ['PART', 'DW1234', 1500],
      ['SERVICE', null, 250],
    ]);
    expect(paid.notes[0]!.body).toBe('Customer waited');
    expect(paid.statusChanges).toEqual([expect.objectContaining({ fromStatus: null, toStatus: 'PAID', reason: 'Imported from the old system' })]);
    expect(paid.createdAt.toISOString()).toBe(albertaTime('2026-11-03', '12:00').toISOString()); // midday in Edmonton

    const booked = await db.job.findUniqueOrThrow({ where: { number: 1502 } });
    expect(booked).toMatchObject({ status: 'SCHEDULED', locationId: fx.locB, totalCents: 3675 });
    expect(booked.scheduledStart!.toISOString()).toBe(albertaTime('2027-01-15', '10:00').toISOString());

    // The unpaid job: its invoice keeps the old number, and the part already paid is a payment.
    const owing = await db.invoice.findFirstOrThrow({ where: { job: { number: 1501 } }, include: { lines: true, allocations: { include: { payment: true } } } });
    expect(owing).toMatchObject({
      number: 880,
      status: 'PARTIALLY_PAID',
      totalCents: 12_350, // 2 × 35 + 5% GST, and 50 without tax
      amountPaidCents: 10_000,
      billToName: 'Prairie Motors',
      billToAddress: '1 Main St\nNisku, AB  T9E 7N5',
      poNumber: 'PO-10',
    });
    expect(owing.issueDate.toISOString().slice(0, 10)).toBe('2026-11-21');
    expect(owing.dueDate.toISOString().slice(0, 10)).toBe('2026-12-21');
    expect(owing.lines).toHaveLength(2);
    expect(owing.allocations[0]!.payment).toMatchObject({ method: 'OTHER', amountCents: 10_000, reference: 'Old system' });
    expect(await db.job.findUniqueOrThrow({ where: { number: 1501 } })).toMatchObject({ status: 'INVOICED' });

    // The office sees the balance like any other.
    const owner = await loginAs(app, EMAILS.owner);
    await owner.put('/auth/session/location', { locationId: null });
    const history = (await owner.get(`/customers/${dealer.id}/history`)).body;
    expect(history.balanceCents).toBe(2_350);

    // New numbers carry on after the old ones.
    const seq = await db.numberSequence.findMany({ orderBy: { key: 'asc' } });
    expect(seq.find((s) => s.key === 'job')!.nextValue).toBe(1504);
    expect(seq.find((s) => s.key === 'invoice')!.nextValue).toBe(881);

    // Every record is in the activity log, plus one entry for the import itself.
    expect(await db.auditLog.count({ where: { action: 'import' } })).toBe(2 + 4 + 1 + 1);
    const summary = await db.auditLog.findFirstOrThrow({ where: { action: 'legacy_import' } });
    expect(summary.userId).toBe(fx.owner);
  });

  it('refuses the whole import when anything is wrong, and says where', async () => {
    const f = files();
    f.jobs = csv(
      f.jobs,
      '1,AAA,C1,Paid,01/11/2026,,,,,,,,,,,,,,,', // number already used here
      '1600,ZZZ,C1,Paid,01/11/2026,,,,,,,,,,,,,,,',
      '1601,AAA,C9,Paid,01/11/2026,,,,,,,,,,,,,,,',
      '1602,AAA,C1,Lost,01/11/2026,,,,,,,,,,,,,,,',
      '1603,AAA,C1,Paid,31/02/2026,,,,,,,,,,,,,,,',
      '1500,AAA,C1,Paid,01/11/2026,,,,,,,,,,,,,,,',
    );
    f.lines = csv(f.lines!, '1501,Service,,Extra,1,abc,,');
    const r = await run(f);
    expect(r.committed).toBe(false);
    expect(r.errors).toEqual([
      'jobs.csv row 7: shop "ZZZ" not found',
      'jobs.csv row 8: customer "C9" is not in customers.csv',
      'jobs.csv row 9: unknown Status "Lost"',
      'jobs.csv row 10: Created "31/02/2026" is not a date (use DD/MM/YYYY)',
      'jobs.csv row 11: job #1500 appears twice',
      'job-lines.csv row 7: Invalid amount: abc',
      'Job numbers already used here: #1',
    ]);
    expect(await db.customer.count({ where: { legacyRef: { not: null } } })).toBe(0);
  });

  it('warns about what it fixed or left out, and imports the rest', async () => {
    const f = files();
    f.jobs = csv(
      f.jobs,
      '1504,AAA,C2,Invoiced,01/12/2026,,,,2015,Kia,Soul,NOT-A-VIN,,,,,,36.75,,',
      '1505,AAA,C2,Scheduled,01/12/2026,,,,,,,,,,,,,,,',
      '1506,AAA,C2,Completed,01/12/2026,,,,,,,,,,,,,,,$10.00',
    );
    f.lines = csv(f.lines!, '1504,Service,,Rock chip repair,1,35,,', '1506,Service,,Rock chip repair,1,35,,');
    const r = await run(f);
    expect(r.errors).toEqual([]);
    expect(r.warnings).toEqual([
      'jobs.csv row 6: VIN "NOTAVIN" is not 17 valid characters; kept in the vehicle\'s notes',
      'jobs.csv row 7: job #1505 is Scheduled with no booking time; imported as a quote',
      'jobs.csv row 6: job #1504 is Invoiced but fully paid; imported as Paid',
      'jobs.csv row 8: job #1506 totals $36.75 from its lines, but the file says $10.00',
    ]);
    expect(await db.job.findUniqueOrThrow({ where: { number: 1504 } })).toMatchObject({ status: 'PAID' });
    expect(await db.job.findUniqueOrThrow({ where: { number: 1505 } })).toMatchObject({ status: 'QUOTE' });
    expect(await db.vehicle.findFirstOrThrow({ where: { make: 'Kia' } })).toMatchObject({ vin: null, notes: 'VIN from the old system: NOTAVIN' });
  });

  it('runs only once, and only as the owner', async () => {
    expect((await run(files())).committed).toBe(true);
    const again = await run(files());
    expect(again.committed).toBe(false);
    expect(again.errors).toContain('2 of these customers were imported before (same Ref); this import has already been run');

    const manager = await run(files(), true, EMAILS.managerA);
    expect(manager.errors).toEqual([`${EMAILS.managerA} is not an owner account here`]);
  });
});
