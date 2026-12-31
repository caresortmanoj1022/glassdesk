import type { INestApplication } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { PrismaService } from '../src/prisma/prisma.service';
import { EMAILS, seedFixtures, type Fixtures } from './fixtures';
import { albertaTime, createApp, loginAs, type Client as TestClient } from './helpers';

let app: INestApplication;
let prisma: PrismaService;
let fx: Fixtures;
let next = 10;

beforeAll(async () => {
  ({ app, prisma } = await createApp());
});
beforeEach(async () => {
  fx = await seedFixtures(prisma.system);
  next = 10;
  // Keep the fixture payment out of December, whatever today's date is.
  await prisma.system.payment.update({ where: { id: fx.paymentB }, data: { receivedAt: new Date('2026-11-15T18:00:00Z') } });
});
afterAll(async () => {
  await app.close();
});

async function ownerAll(): Promise<TestClient> {
  const owner = await loginAs(app, EMAILS.owner);
  await owner.put('/auth/session/location', { locationId: null });
  return owner;
}

/** Today in Edmonton, plus `days`. */
function day(days = 0): string {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Edmonton' }).format(new Date());
  return new Date(Date.parse(`${today}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

/** An invoice (and its job) with GST at 5% on every line. */
async function invoice(p: {
  locationId: string;
  issueDate: string;
  dueDate?: string;
  lines: { kind: 'SERVICE' | 'PART'; cents: number }[];
  customerId?: string;
  status?: 'ISSUED' | 'PARTIALLY_PAID' | 'PAID' | 'VOID';
  amountPaidCents?: number;
}): Promise<string> {
  const n = next++;
  const customerId = p.customerId ?? fx.customer;
  const subtotalCents = p.lines.reduce((s, l) => s + l.cents, 0);
  const taxCents = p.lines.reduce((s, l) => s + Math.round((l.cents * 500) / 10000), 0);
  const job = await prisma.system.job.create({ data: { number: n, locationId: p.locationId, customerId, createdById: fx.owner, status: 'INVOICED' } });
  const inv = await prisma.system.invoice.create({
    data: {
      number: n,
      locationId: p.locationId,
      jobId: job.id,
      customerId,
      status: p.status ?? 'ISSUED',
      issueDate: new Date(p.issueDate),
      dueDate: new Date(p.dueDate ?? p.issueDate),
      billToName: 'x',
      subtotalCents,
      taxCents,
      totalCents: subtotalCents + taxCents,
      amountPaidCents: p.amountPaidCents ?? 0,
      createdById: fx.owner,
      lines: {
        create: p.lines.map((l, i) => ({
          sortOrder: i,
          kind: l.kind,
          description: l.kind,
          quantity: new Prisma.Decimal(1),
          unitPriceCents: l.cents,
          taxable: true,
          taxRateBps: 500,
          lineSubtotalCents: l.cents,
          lineTaxCents: Math.round((l.cents * 500) / 10000),
          lineTotalCents: l.cents + Math.round((l.cents * 500) / 10000),
        })),
      },
    },
  });
  return inv.id;
}

describe('sales report', () => {
  beforeEach(async () => {
    const walkIn = await prisma.system.customer.create({ data: { type: 'RETAIL', displayName: 'Walk In' } });
    await invoice({ locationId: fx.locA, issueDate: '2026-12-03', lines: [{ kind: 'SERVICE', cents: 10000 }, { kind: 'PART', cents: 20000 }] });
    await invoice({ locationId: fx.locB, issueDate: '2026-12-31', lines: [{ kind: 'SERVICE', cents: 5000 }], customerId: walkIn.id });
    await invoice({ locationId: fx.locA, issueDate: '2026-12-05', lines: [{ kind: 'SERVICE', cents: 99900 }], status: 'VOID' });
    await invoice({ locationId: fx.locA, issueDate: '2027-01-01', lines: [{ kind: 'SERVICE', cents: 77700 }] });
    await prisma.system.payment.create({
      data: { locationId: fx.locA, customerId: fx.customer, method: 'CASH', amountCents: 4000, receivedAt: albertaTime('2026-12-01', '00:00'), recordedById: fx.owner },
    });
    await prisma.system.payment.create({
      data: { locationId: fx.locA, customerId: fx.customer, method: 'CASH', amountCents: 800, receivedAt: new Date('2026-12-10T18:00:00Z'), recordedById: fx.owner, voidedAt: new Date() },
    });
    // 06:59 UTC on Jan 1 is still Dec 31 in Edmonton.
    await prisma.system.payment.create({
      data: { locationId: fx.locB, customerId: fx.customer, method: 'CASH', amountCents: 300, receivedAt: albertaTime('2026-12-31', '23:59'), recordedById: fx.owner },
    });
  });

  it('adds up invoices by issue date across locations, leaving out void ones', async () => {
    const o = await ownerAll();
    const res = await o.get('/reports/sales?from=2026-12-01&to=2026-12-31');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      from: '2026-12-01',
      to: '2026-12-31',
      groupBy: 'day',
      totals: { invoiceCount: 2, subtotalCents: 35000, taxCents: 1750, totalCents: 36750, servicesCents: 15000, partsCents: 20000 },
      paymentsReceivedCents: 4300,
      byLocation: [
        { code: 'AAA', name: 'Alpha', invoiceCount: 1, subtotalCents: 30000, totalCents: 31500 },
        { code: 'BBB', name: 'Bravo', invoiceCount: 1, subtotalCents: 5000, totalCents: 5250 },
      ],
      topCustomers: [
        { name: 'Fleet Co', invoiceCount: 1, subtotalCents: 30000 },
        { name: 'Walk In', invoiceCount: 1, subtotalCents: 5000 },
      ],
    });
    expect(res.body.byPeriod).toHaveLength(31);
    expect(res.body.byPeriod[0]).toEqual({ period: '2026-12-01', invoiceCount: 0, subtotalCents: 0, taxCents: 0, totalCents: 0 });
    expect(res.body.byPeriod[2]).toMatchObject({ period: '2026-12-03', invoiceCount: 1, subtotalCents: 30000 });
  });

  it('shows a manager their own location only', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    const res = await a.get('/reports/sales?from=2026-12-01&to=2026-12-31');
    expect(res.body.totals).toMatchObject({ invoiceCount: 1, subtotalCents: 30000, servicesCents: 10000, partsCents: 20000 });
    expect(res.body.paymentsReceivedCents).toBe(4000);
    expect(res.body.byLocation.map((l: { code: string }) => l.code)).toEqual(['AAA']);
  });

  it('groups long ranges by month and checks the dates', async () => {
    const o = await ownerAll();
    const res = await o.get('/reports/sales?from=2026-11-01&to=2027-01-31');
    expect(res.body.groupBy).toBe('month');
    expect(res.body.byPeriod.map((p: { period: string; subtotalCents: number }) => [p.period, p.subtotalCents])).toEqual([
      ['2026-11', 20000], // the two fixture invoices
      ['2026-12', 35000],
      ['2027-01', 77700],
    ]);
    expect(res.body.paymentsReceivedCents).toBe(10500 + 4300);

    expect((await o.get('/reports/sales?from=2026-12-31&to=2026-12-01')).status).toBe(400);
    expect((await o.get('/reports/sales?from=2020-01-01&to=2026-12-31')).status).toBe(400);
    expect((await o.get('/reports/sales')).status).toBe(400);
  });
});

describe('unpaid invoices report', () => {
  it('ages what is owing by days past due, per customer, most owed first', async () => {
    const other = await prisma.system.customer.create({ data: { type: 'RETAIL', displayName: 'Small Owing', phone: '780-555-0100' } });
    // Fixture invoice A: $105 due 45 days ago, $5 paid. Invoice B: paid in full.
    await prisma.system.invoice.update({ where: { id: fx.invoiceA }, data: { dueDate: new Date(day(-45)), amountPaidCents: 500, status: 'PARTIALLY_PAID' } });
    await prisma.system.invoice.update({ where: { id: fx.invoiceB }, data: { amountPaidCents: 10500, status: 'PAID' } });
    await invoice({ locationId: fx.locA, issueDate: day(-1), dueDate: day(10), lines: [{ kind: 'SERVICE', cents: 2000 }], customerId: other.id });
    await invoice({ locationId: fx.locB, issueDate: day(-100), dueDate: day(-95), lines: [{ kind: 'PART', cents: 40000 }] });
    await invoice({ locationId: fx.locA, issueDate: day(-100), dueDate: day(-95), lines: [{ kind: 'PART', cents: 1 }], status: 'VOID' });

    const o = await ownerAll();
    const res = await o.get('/reports/unpaid');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      asOf: day(),
      invoiceCount: 3,
      balanceCents: 10000 + 42000 + 2100,
      aging: { current: 2100, days1to30: 0, days31to60: 10000, days61to90: 0, over90: 42000 },
    });
    expect(res.body.customers.map((c: { name: string; balanceCents: number; oldestDaysOverdue: number }) => [c.name, c.balanceCents, c.oldestDaysOverdue])).toEqual([
      ['Fleet Co', 52000, 95],
      ['Small Owing', 2100, 0],
    ]);
    expect(res.body.customers[0].invoices.map((i: { locationCode: string; balanceCents: number; bucket: string }) => [i.locationCode, i.balanceCents, i.bucket])).toEqual([
      ['BBB', 42000, 'over90'],
      ['AAA', 10000, 'days31to60'],
    ]);
    expect(res.body.customers[1]).toMatchObject({ phone: '780-555-0100' });

    const b = await loginAs(app, EMAILS.managerB);
    expect((await b.get('/reports/unpaid')).body).toMatchObject({ invoiceCount: 1, balanceCents: 42000, aging: { over90: 42000 } });
  });
});

describe('stock value report', () => {
  it('values stock on hand at cost per location and part', async () => {
    const mk = (code: string) => prisma.system.catalogItem.create({ data: { kind: 'PART', code, name: `Part ${code}`, defaultPriceCents: 10000, trackInventory: true } });
    const glass = (await mk('GL1')).id;
    const clips = (await mk('CL1')).id;
    await mk('EMPTY');
    const o = await ownerAll();
    const receive = (itemId: string, quantity: number, unitCostCents: number, locationId: string) =>
      o.post('/stock/adjustments', { itemId, reason: 'RECEIVED', quantity, unitCostCents, locationId });
    await receive(glass, 4, 5000, fx.locA);
    await receive(glass, 2, 6000, fx.locB);
    await receive(clips, 10, 100, fx.locA);
    await o.post('/stock/adjustments', { itemId: clips, reason: 'DAMAGED', quantity: -10, locationId: fx.locA });

    const res = await o.get('/reports/stock-value');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      asOf: day(),
      valueCents: 32000,
      locations: [
        { code: 'AAA', valueCents: 20000, partCount: 1 },
        { code: 'BBB', valueCents: 12000, partCount: 1 },
      ],
    });
    // Clips are all gone, so they drop off; the part with no stock never shows.
    expect(res.body.items.map((i: { code: string; locationCode: string; onHand: number; unitCostCents: number; valueCents: number }) => [i.code, i.locationCode, i.onHand, i.unitCostCents, i.valueCents])).toEqual([
      ['GL1', 'AAA', 4, 5000, 20000],
      ['GL1', 'BBB', 2, 6000, 12000],
    ]);

    const b = await loginAs(app, EMAILS.managerB);
    expect((await b.get('/reports/stock-value')).body).toMatchObject({ valueCents: 12000, locations: [{ code: 'BBB' }], items: [{ locationCode: 'BBB' }] });
  });
});

describe('report access', () => {
  it('is for owners and managers only', async () => {
    const t = await loginAs(app, EMAILS.techA);
    for (const url of ['/reports/sales?from=2026-12-01&to=2026-12-31', '/reports/unpaid', '/reports/stock-value']) {
      expect((await t.get(url)).status).toBe(403);
    }
  });
});
