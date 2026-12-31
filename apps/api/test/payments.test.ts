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

/** Another invoiced job for the fixture customer (or another customer). */
async function invoice(totalCents: number, locationId = fx.locA, customerId = fx.customer): Promise<string> {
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
      issueDate: new Date('2026-12-01'),
      dueDate: new Date('2026-12-31'),
      billToName: 'Fleet Co',
      subtotalCents: totalCents,
      taxCents: 0,
      totalCents,
      createdById: fx.owner,
    },
  });
  return inv.id;
}

const pay = (allocations: { invoiceId: string; amountCents: number }[], amountCents: number, extra: Record<string, unknown> = {}) => ({
  customerId: fx.customer,
  method: 'CHEQUE',
  amountCents,
  reference: '1001',
  allocations,
  ...extra,
});

describe('recording payments', () => {
  it('pays an invoice in full, marks it and its job paid, and audits it', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const res = await c.post('/payments', pay([{ invoiceId: fx.invoiceA, amountCents: 10500 }], 10500));
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ method: 'CHEQUE', amountCents: 10500, appliedCents: 10500, unappliedCents: 0, locationId: fx.locA, recordedBy: { id: fx.managerA } });
    expect(res.body.allocations).toEqual([expect.objectContaining({ invoiceId: fx.invoiceA, invoiceNumber: 1, amountCents: 10500 })]);

    const inv = (await c.get(`/invoices/${fx.invoiceA}`)).body;
    expect(inv).toMatchObject({ status: 'PAID', amountPaidCents: 10500, balanceCents: 0, canPay: false, canVoid: false });
    expect(inv.payments).toEqual([expect.objectContaining({ paymentId: res.body.id, amountCents: 10500, voided: false })]);

    const job = (await c.get(`/jobs/${fx.jobA}`)).body;
    expect(job.status).toBe('PAID');
    expect(job.statusChanges.at(-1)).toMatchObject({ fromStatus: 'INVOICED', toStatus: 'PAID', reason: 'Invoice #1 paid' });

    const actions = await prisma.system.auditLog.findMany({ where: { userId: fx.managerA }, select: { entityType: true, action: true } });
    expect(actions).toEqual(
      expect.arrayContaining([
        { entityType: 'Payment', action: 'create' },
        { entityType: 'Invoice', action: 'payment' },
        { entityType: 'Job', action: 'status' },
      ]),
    );
  });

  it('lets one cheque pay several invoices and keeps the rest as credit to apply later', async () => {
    const small = await invoice(5000);
    const later = await invoice(9000);
    const c = await loginAs(app, EMAILS.managerA);
    const res = await c.post('/payments', pay([{ invoiceId: fx.invoiceA, amountCents: 10500 }, { invoiceId: small, amountCents: 5000 }], 20000));
    expect(res.body).toMatchObject({ appliedCents: 15500, unappliedCents: 4500 });
    expect((await c.get(`/payments?customerId=${fx.customer}&withCredit=true`)).body.items.map((p: { id: string }) => p.id)).toEqual([res.body.id]);

    const applied = await c.post(`/payments/${res.body.id}/apply`, { allocations: [{ invoiceId: later, amountCents: 4500 }] });
    expect(applied.status).toBe(200);
    expect(applied.body).toMatchObject({ appliedCents: 20000, unappliedCents: 0 });
    expect((await c.get(`/invoices/${later}`)).body).toMatchObject({ status: 'PARTIALLY_PAID', balanceCents: 4500, canPay: true });

    expect((await c.post(`/payments/${res.body.id}/apply`, { allocations: [{ invoiceId: later, amountCents: 100 }] })).status).toBe(400);
  });

  it('pages the payments with credit by the ones that have it, so no page comes back short', async () => {
    const elsewhere = await invoice(1_000_000, fx.locB);
    const here = await invoice(1_000_000);
    // 260 payments, newest first by index. Every fourth one still has credit; the rest are used
    // up, some on an invoice at a location the manager can't see. One voided payment never shows.
    const ids = Array.from({ length: 260 }, () => crypto.randomUUID());
    await prisma.system.payment.createMany({
      data: ids.map((id, i) => ({
        id,
        locationId: fx.locA,
        customerId: fx.customer,
        method: 'CHEQUE' as const,
        amountCents: 1000,
        receivedAt: new Date(Date.UTC(2026, 11, 1) - i * 60_000),
        recordedById: fx.owner,
        ...(i === 1 ? { voidedAt: new Date(), voidedById: fx.owner, voidReason: 'Test' } : {}),
      })),
    });
    await prisma.system.paymentAllocation.createMany({
      data: ids.flatMap((id, i) =>
        i % 4 === 0 || i === 1 ? [] : [{ paymentId: id, invoiceId: i % 2 ? elsewhere : here, amountCents: 1000 }],
      ),
    });
    const withCredit = ids.filter((_, i) => i % 4 === 0);

    const c = await loginAs(app, EMAILS.managerA);
    const first = await c.get(`/payments?customerId=${fx.customer}&withCredit=true`);
    expect(first.body.items).toHaveLength(50);
    expect(first.body.nextCursor).not.toBeNull();
    const second = await c.get(`/payments?customerId=${fx.customer}&withCredit=true&cursor=${first.body.nextCursor}`);
    expect(second.body.nextCursor).toBeNull();
    const seen = [...first.body.items, ...second.body.items];
    expect(seen.map((p: { id: string }) => p.id)).toEqual(withCredit);
    expect(seen.every((p: { unappliedCents: number }) => p.unappliedCents === 1000)).toBe(true);
  });

  it('applies credit to an invoice the same payment already part-paid', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const res = await c.post('/payments', pay([{ invoiceId: fx.invoiceA, amountCents: 4000 }], 10500));
    expect(res.body).toMatchObject({ appliedCents: 4000, unappliedCents: 6500 });

    const applied = await c.post(`/payments/${res.body.id}/apply`, { allocations: [{ invoiceId: fx.invoiceA, amountCents: 6500 }] });
    expect(applied.status).toBe(200);
    expect(applied.body).toMatchObject({ appliedCents: 10500, unappliedCents: 0 });
    expect(applied.body.allocations).toEqual([expect.objectContaining({ invoiceId: fx.invoiceA, amountCents: 10500 })]);
    expect((await c.get(`/invoices/${fx.invoiceA}`)).body).toMatchObject({ status: 'PAID', balanceCents: 0 });

    // Voiding it takes the whole amount back off the invoice.
    expect((await c.post(`/payments/${res.body.id}/void`, { reason: 'Cheque bounced' })).status).toBe(200);
    expect((await c.get(`/invoices/${fx.invoiceA}`)).body).toMatchObject({ amountPaidCents: 0, balanceCents: 10500 });
  });

  it('refuses to overpay, to pay another customer or a void invoice, and to apply more than was received', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    expect((await c.post('/payments', pay([{ invoiceId: fx.invoiceA, amountCents: 10501 }], 20000))).status).toBe(400);
    expect((await c.post('/payments', pay([{ invoiceId: fx.invoiceA, amountCents: 10500 }], 10000))).status).toBe(400);

    const other = await prisma.system.customer.create({ data: { type: 'RETAIL', displayName: 'Someone Else' } });
    const theirs = await invoice(3000, fx.locA, other.id);
    const res = await c.post('/payments', pay([{ invoiceId: theirs, amountCents: 3000 }], 3000));
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/another customer/);

    const voided = await invoice(3000);
    await prisma.system.invoice.update({ where: { id: voided }, data: { status: 'VOID' } });
    expect((await c.post('/payments', pay([{ invoiceId: voided, amountCents: 3000 }], 3000))).status).toBe(409);

    // Nothing was written by the refused calls.
    expect(await prisma.system.payment.count({ where: { recordedById: fx.managerA } })).toBe(0);
  });

  it('records a deposit with no invoice as credit on the account', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const res = await c.post('/payments', pay([], 25000, { method: 'E_TRANSFER' }));
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ appliedCents: 0, unappliedCents: 25000 });
  });

  it('lets only one of two racing payments take the same balance', async () => {
    const [a, b] = await Promise.all([loginAs(app, EMAILS.managerA), loginAs(app, EMAILS.owner)]);
    const body = pay([{ invoiceId: fx.invoiceA, amountCents: 10500 }], 10500, { locationId: fx.locA });
    const results = await Promise.all([a.post('/payments', body), b.post('/payments', body)]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 400]);
    expect((await prisma.system.invoice.findUniqueOrThrow({ where: { id: fx.invoiceA } })).amountPaidCents).toBe(10500);
  });
});

describe('voiding payments', () => {
  it('puts the money back on the invoices and the job back to invoiced', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const p = (await c.post('/payments', pay([{ invoiceId: fx.invoiceA, amountCents: 10500 }], 10500))).body;

    expect((await c.post(`/payments/${p.id}/void`, { reason: 'x' })).status).toBe(400);
    const res = await c.post(`/payments/${p.id}/void`, { reason: 'Cheque bounced' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ voidReason: 'Cheque bounced', voidedBy: { id: fx.managerA }, appliedCents: 0, unappliedCents: 0, canVoid: false });

    const inv = (await c.get(`/invoices/${fx.invoiceA}`)).body;
    expect(inv).toMatchObject({ status: 'ISSUED', amountPaidCents: 0, balanceCents: 10500, canPay: true, canVoid: true });
    expect(inv.payments[0]).toMatchObject({ voided: true });
    const job = (await c.get(`/jobs/${fx.jobA}`)).body;
    expect(job.status).toBe('INVOICED');
    expect(job.statusChanges.at(-1).reason).toBe('Payment voided: Cheque bounced');

    expect((await c.post(`/payments/${p.id}/void`, { reason: 'Again' })).status).toBe(409);
  });
});

describe('locations and permissions', () => {
  it("keeps payments inside the location's walls, and lets only the owner pay across them", async () => {
    const a = await loginAs(app, EMAILS.managerA);
    expect((await a.post('/payments', pay([{ invoiceId: fx.invoiceB, amountCents: 100 }], 100))).status).toBe(404);
    expect((await a.get(`/payments/${fx.paymentB}`)).status).toBe(404);
    expect((await a.post(`/payments/${fx.paymentB}/void`, { reason: 'Not mine' })).status).toBe(404);
    expect((await a.get('/payments')).body.items).toHaveLength(0);

    const owner = await loginAs(app, EMAILS.owner);
    const cross = await owner.post('/payments', pay([{ invoiceId: fx.invoiceB, amountCents: 500 }], 500, { locationId: fx.locA }));
    expect(cross.status).toBe(201);

    // Manager A can see the payment (taken at A) but not the B invoice it paid, so cannot void it.
    expect((await a.get(`/payments/${cross.body.id}`)).body).toMatchObject({ appliedCents: 500, allocations: [] });
    expect((await a.post(`/payments/${cross.body.id}/void`, { reason: 'Mistake' })).status).toBe(403);
  });

  it('needs a location when the owner views all locations, and only allows locations the user works at', async () => {
    const owner = await loginAs(app, EMAILS.owner);
    expect((await owner.put('/auth/session/location', { locationId: null })).status).toBe(200);
    const none = await owner.post('/payments', pay([{ invoiceId: fx.invoiceB, amountCents: 100 }], 100));
    expect(none.status).toBe(400);
    const atB = await owner.post('/payments', pay([{ invoiceId: fx.invoiceB, amountCents: 100 }], 100, { locationId: fx.locB }));
    expect(atB.status).toBe(201);
    expect(atB.body).toMatchObject({ locationId: fx.locB, appliedCents: 100 });

    // A manager cannot book money into another shop's till.
    const a = await loginAs(app, EMAILS.managerA);
    expect((await a.post('/payments', pay([], 100, { locationId: fx.locB }))).status).toBeGreaterThanOrEqual(400);
    expect((await a.get('/payments')).body.items).toHaveLength(0);
  });

  it('technicians and the shared iPad cannot take or see payments', async () => {
    for (const email of [EMAILS.techA, EMAILS.deviceA]) {
      const c = await loginAs(app, email);
      expect((await c.get('/payments')).status).toBe(403);
      expect((await c.post('/payments', pay([], 100))).status).toBe(403);
    }
  });
});
