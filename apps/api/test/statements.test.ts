import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { PrismaService } from '../src/prisma/prisma.service';
import { EMAILS, seedFixtures, type Fixtures } from './fixtures';
import { createApp, loginAs } from './helpers';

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
});
afterAll(async () => {
  await app.close();
});

/**
 * The fixtures give the customer invoice #1 (location A) and #2 (location B), both
 * $105.00 issued 1 Nov 2026 and due 1 Dec 2026. #2 is paid by a location-B payment
 * received today.
 */
async function invoice(totalCents: number, issueDate: string, dueDate: string, locationId = fx.locA, customerId = fx.customer): Promise<{ id: string; number: number }> {
  const n = next++;
  const job = await prisma.system.job.create({
    data: { number: n, locationId, customerId, createdById: fx.owner, status: 'INVOICED', totalCents, subtotalCents: totalCents },
  });
  const inv = await prisma.system.invoice.create({
    data: {
      number: n,
      locationId,
      jobId: job.id,
      customerId,
      issueDate: new Date(issueDate),
      dueDate: new Date(dueDate),
      billToName: 'Fleet Co',
      poNumber: `PO-${n}`,
      subtotalCents: totalCents,
      taxCents: 0,
      totalCents,
      createdById: fx.owner,
    },
  });
  return { id: inv.id, number: n };
}

async function payment(amountCents: number, receivedAt: string, allocations: { invoiceId: string; amountCents: number }[], locationId = fx.locA, customerId = fx.customer) {
  return prisma.system.payment.create({
    data: {
      locationId,
      customerId,
      method: 'CHEQUE',
      reference: `CHQ-${amountCents}`,
      amountCents,
      receivedAt: new Date(receivedAt),
      recordedById: fx.owner,
      allocations: { create: allocations },
    },
  });
}

/** October: a $200 invoice, $150 paid. November: #1 paid by a $120 cheque, $15 left as credit. */
async function octoberAndNovember() {
  const oct = await invoice(20000, '2026-10-10', '2026-11-09');
  await payment(15000, '2026-10-20T18:00:00Z', [{ invoiceId: oct.id, amountCents: 15000 }]);
  const nov = await payment(12000, '2026-11-15T18:00:00Z', [{ invoiceId: fx.invoiceA, amountCents: 10500 }]);
  return { oct, nov };
}

describe('monthly statement', () => {
  it('shows the opening balance, the month, the closing balance and aging across all locations', async () => {
    const { oct } = await octoberAndNovember();
    const owner = await loginAs(app, EMAILS.owner);
    await owner.put('/auth/session/location', { locationId: null });

    const res = await owner.get(`/customers/${fx.customer}/statement?month=2026-11`);
    expect(res.status).toBe(200);
    const s = res.body;
    expect(s).toMatchObject({
      month: '2026-11',
      periodStart: '2026-11-01',
      periodEnd: '2026-11-30',
      statementDate: '2026-11-30',
      openingBalanceCents: 5000,
      chargesCents: 21000,
      creditsCents: 12000,
      closingBalanceCents: 14000,
      unappliedCreditCents: 1500,
    });
    expect(s.activity.map((l: { description: string; balanceCents: number }) => [l.description, l.balanceCents])).toEqual([
      ['Invoice #1', 15500],
      ['Invoice #2', 26000],
      ['Payment, cheque CHQ-12000', 14000],
    ]);
    // On 30 Nov: October's invoice owes $50 (21 days late); #2 is not due yet and its payment came in December.
    expect(s.openInvoices.map((i: { number: number; balanceCents: number; bucket: string; daysOverdue: number }) => [i.number, i.balanceCents, i.bucket, i.daysOverdue])).toEqual([
      [oct.number, 5000, 'days1to30', 21],
      [2, 10500, 'current', 0],
    ]);
    expect(s.aging).toEqual({ current: 10500, days1to30: 5000, days31to60: 0, days61to90: 0, over90: 0 });
    // The closing balance is always what is owing minus unused credit.
    expect(s.openInvoices.reduce((t: number, i: { balanceCents: number }) => t + i.balanceCents, 0) - s.unappliedCreditCents).toBe(s.closingBalanceCents);
    expect(s.locations.map((l: { code: string }) => l.code).sort()).toHaveLength(2);
  });

  it('defaults to the current month, up to today', async () => {
    const owner = await loginAs(app, EMAILS.owner);
    await owner.put('/auth/session/location', { locationId: null });
    const s = (await owner.get(`/customers/${fx.customer}/statement`)).body;
    expect(s.statementDate.slice(0, 7)).toBe(s.month);
    expect(s.statementDate <= s.periodEnd).toBe(true);
    // The fixture payment for #2 was received today.
    expect(s.activity).toEqual([expect.objectContaining({ kind: 'PAYMENT', creditCents: 10500 })]);
    expect(s.openInvoices.map((i: { number: number }) => i.number)).toEqual([1]);
  });

  it("only covers the viewer's location", async () => {
    await octoberAndNovember();
    const a = await loginAs(app, EMAILS.managerA);
    const s = (await a.get(`/customers/${fx.customer}/statement?month=2026-11`)).body;
    expect(s).toMatchObject({ openingBalanceCents: 5000, chargesCents: 10500, creditsCents: 12000, closingBalanceCents: 3500 });
    expect(s.locations).toHaveLength(1);
    expect(JSON.stringify(s)).not.toContain('#2');
    expect(s.openInvoices.map((i: { locationCode: string }) => i.locationCode)).toEqual([expect.any(String)]);
  });

  it('splits a payment taken at one location that paid an invoice at another', async () => {
    const d = await invoice(8000, '2026-11-05', '2026-12-05', fx.locB);
    // Taken at A: $80 pays the B invoice, $20 stays as credit.
    await payment(10000, '2026-11-20T18:00:00Z', [{ invoiceId: d.id, amountCents: 8000 }], fx.locA);

    const a = (await (await loginAs(app, EMAILS.managerA)).get(`/customers/${fx.customer}/statement?month=2026-11`)).body;
    expect(a.activity).toContainEqual(expect.objectContaining({ kind: 'PAYMENT', creditCents: 2000 }));
    expect(a.unappliedCreditCents).toBe(2000);
    expect(JSON.stringify(a)).not.toContain(`#${d.number}`);

    const b = (await (await loginAs(app, EMAILS.managerB)).get(`/customers/${fx.customer}/statement?month=2026-11`)).body;
    expect(b.activity).toContainEqual(
      expect.objectContaining({ date: '2026-11-20', description: 'Payment received at another location', creditCents: 8000 }),
    );
    expect(b.openInvoices.map((i: { number: number }) => i.number)).toEqual([2]);
    expect(b.closingBalanceCents).toBe(10500);
  });

  it('leaves out void invoices and void payments', async () => {
    const { nov } = await octoberAndNovember();
    await prisma.system.payment.update({ where: { id: nov.id }, data: { voidedAt: new Date(), voidReason: 'Bounced' } });
    const extra = await invoice(5000, '2026-11-10', '2026-12-10');
    await prisma.system.invoice.update({ where: { id: extra.id }, data: { status: 'VOID', voidedAt: new Date() } });

    const a = (await (await loginAs(app, EMAILS.managerA)).get(`/customers/${fx.customer}/statement?month=2026-11`)).body;
    expect(a).toMatchObject({ creditsCents: 0, closingBalanceCents: 15500, unappliedCreditCents: 0 });
    expect(a.activity.map((l: { description: string }) => l.description)).toEqual(['Invoice #1']);
    expect(a.openInvoices.map((i: { number: number }) => i.number)).toContain(1);
  });

  it('refuses future months, bad input, unknown customers and roles without invoice access', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    expect((await a.get(`/customers/${fx.customer}/statement?month=2099-01`)).status).toBe(400);
    expect((await a.get(`/customers/${fx.customer}/statement?month=2026-13`)).status).toBe(400);
    expect((await a.get('/customers/00000000-0000-4000-8000-000000000000/statement')).status).toBe(404);
    for (const email of [EMAILS.techA, EMAILS.deviceA]) {
      expect((await (await loginAs(app, email)).get(`/customers/${fx.customer}/statement`)).status).toBe(403);
    }
  });
});

describe('statements for every account', () => {
  const names = (run: { statements: { customer: { name: string } }[] }) => run.statements.map((s) => s.customer.name);

  it('gives each business account with a balance its statement, and skips the rest', async () => {
    await octoberAndNovember();
    const db = prisma.system;
    const paidUp = await db.customer.create({ data: { type: 'BUSINESS', displayName: 'Aardvark Paid Up' } });
    const paidInv = await invoice(4000, '2026-11-02', '2026-12-02', fx.locA, paidUp.id);
    await payment(4000, '2026-11-03T18:00:00Z', [{ invoiceId: paidInv.id, amountCents: 4000 }], fx.locA, paidUp.id);
    const inCredit = await db.customer.create({ data: { type: 'BUSINESS', displayName: 'Zed Haulage' } });
    await payment(5000, '2026-11-04T18:00:00Z', [], fx.locA, inCredit.id);
    const retail = await db.customer.create({ data: { type: 'RETAIL', displayName: 'Bea Walk-in' } });
    await invoice(9900, '2026-11-05', '2026-11-05', fx.locA, retail.id);
    await db.customer.create({ data: { type: 'BUSINESS', displayName: 'Quiet Motors' } });

    const owner = await loginAs(app, EMAILS.owner);
    await owner.put('/auth/session/location', { locationId: null });
    const res = await owner.get('/statements?month=2026-11');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ month: '2026-11', statementDate: '2026-11-30' });
    expect(names(res.body)).toEqual(['Fleet Co', 'Zed Haulage']);
    // The same numbers as the customer's own statement page.
    const single = (await owner.get(`/customers/${fx.customer}/statement?month=2026-11`)).body;
    expect(res.body.statements[0]).toEqual(single);
    expect(res.body.statements[1].closingBalanceCents).toBe(-5000);
  });

  it("only counts the viewer's location", async () => {
    const beeOnly = await prisma.system.customer.create({ data: { type: 'BUSINESS', displayName: 'Bee Only Fleet' } });
    await invoice(7000, '2026-11-08', '2026-12-08', fx.locB, beeOnly.id);

    const a = (await (await loginAs(app, EMAILS.managerA)).get('/statements?month=2026-11')).body;
    expect(names(a)).toEqual(['Fleet Co']);
    expect(a.statements[0].locations).toHaveLength(1);
    const b = (await (await loginAs(app, EMAILS.managerB)).get('/statements?month=2026-11')).body;
    expect(names(b)).toEqual(['Bee Only Fleet', 'Fleet Co']);
  });

  it('refuses future months and roles without invoice access', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    expect((await a.get('/statements?month=2099-01')).status).toBe(400);
    for (const email of [EMAILS.techA, EMAILS.deviceA]) {
      expect((await (await loginAs(app, email)).get('/statements')).status).toBe(403);
    }
  });
});
