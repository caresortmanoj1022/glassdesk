import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { PrismaService } from '../src/prisma/prisma.service';
import { EMAILS, seedFixtures, type Fixtures } from './fixtures';
import { createApp, loginAs } from './helpers';

let app: INestApplication;
let prisma: PrismaService;
let fx: Fixtures;

beforeAll(async () => {
  ({ app, prisma } = await createApp());
});
beforeEach(async () => {
  fx = await seedFixtures(prisma.system);
});
afterAll(async () => {
  await app.close();
});

/** A payment received at Alpha, applied to the given invoices. */
const payment = (amounts: [invoiceId: string, cents: number][]) =>
  prisma.system.payment.create({
    data: {
      locationId: fx.locA,
      customerId: fx.customer,
      method: 'CHEQUE',
      amountCents: amounts.reduce((s, [, c]) => s + c, 0),
      receivedAt: new Date(),
      recordedById: fx.owner,
      allocations: { create: amounts.map(([invoiceId, amountCents]) => ({ invoiceId, amountCents })) },
    },
  });

/** Another invoiced job at Alpha for the fixture customer. */
async function otherInvoice(): Promise<string> {
  const job = await prisma.system.job.create({ data: { number: 50, locationId: fx.locA, customerId: fx.customer, createdById: fx.owner, status: 'INVOICED', totalCents: 2000 } });
  const inv = await prisma.system.invoice.create({
    data: { number: 50, locationId: fx.locA, jobId: job.id, customerId: fx.customer, issueDate: new Date('2026-12-01'), dueDate: new Date('2026-12-01'), billToName: 'Fleet Co', subtotalCents: 2000, taxCents: 0, totalCents: 2000, createdById: fx.owner },
  });
  return inv.id;
}

const move = { locationId: '', reason: 'Booked at the wrong shop' };

describe('moving a job to another shop', () => {
  it('moves the job, its open invoice and the payment made only for it; staff at the old shop no longer see it', async () => {
    await prisma.system.job.update({ where: { id: fx.jobA }, data: { assignedUserId: fx.techA } });
    const paid = await payment([[fx.invoiceA, 5000]]);
    const owner = await loginAs(app, EMAILS.owner);

    const res = await owner.post(`/jobs/${fx.jobA}/move`, { ...move, locationId: fx.locB });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ locationId: fx.locB, assignedUser: null });
    expect(res.body.notes.map((n: { body: string }) => n.body)).toContain('Moved from Alpha to Bravo: Booked at the wrong shop');

    expect(await prisma.system.invoice.findUniqueOrThrow({ where: { id: fx.invoiceA } })).toMatchObject({ locationId: fx.locB });
    expect(await prisma.system.payment.findUniqueOrThrow({ where: { id: paid.id } })).toMatchObject({ locationId: fx.locB });

    // Alpha's manager loses it; Bravo's manager has it.
    expect((await (await loginAs(app, EMAILS.managerA)).get(`/jobs/${fx.jobA}`)).status).toBe(404);
    expect((await (await loginAs(app, EMAILS.managerB)).get(`/jobs/${fx.jobA}`)).status).toBe(200);

    // On both shops' activity, in plain words.
    const audit = await prisma.system.auditLog.findMany({ where: { action: 'move' }, orderBy: { id: 'asc' } });
    expect(audit.map((a) => [a.entityType, a.locationId])).toEqual([
      ['Job', fx.locA],
      ['Job', fx.locB],
      ['Invoice', fx.locB],
      ['Payment', fx.locB],
    ]);
    expect(audit[0]).toMatchObject({
      userId: fx.owner,
      before: { shop: 'Alpha' },
      after: { shop: 'Bravo', reason: 'Booked at the wrong shop', assignedTo: "nobody (they don't work at Bravo)" },
    });
  });

  it('leaves a payment that also paid other invoices where it was received', async () => {
    const other = await otherInvoice();
    const shared = await payment([
      [fx.invoiceA, 5000],
      [other, 2000],
    ]);
    const owner = await loginAs(app, EMAILS.owner);
    expect((await owner.post(`/jobs/${fx.jobA}/move`, { ...move, locationId: fx.locB })).status).toBe(200);
    expect(await prisma.system.invoice.findUniqueOrThrow({ where: { id: fx.invoiceA } })).toMatchObject({ locationId: fx.locB });
    expect(await prisma.system.payment.findUniqueOrThrow({ where: { id: shared.id } })).toMatchObject({ locationId: fx.locA });
  });

  it('is for the owner only, working in "All locations", and needs a reason', async () => {
    const manager = await loginAs(app, EMAILS.managerA);
    expect((await manager.post(`/jobs/${fx.jobA}/move`, { ...move, locationId: fx.locB })).status).toBe(403);

    const owner = await loginAs(app, EMAILS.owner);
    expect((await owner.post(`/jobs/${fx.jobA}/move`, { locationId: fx.locB, reason: ' ' })).status).toBe(400);
    expect((await owner.post(`/jobs/${fx.jobA}/move`, { ...move, locationId: fx.locA })).body.message).toBe('The job is already at Alpha');

    expect((await owner.put('/auth/session/location', { locationId: fx.locA })).status).toBe(200);
    const res = await owner.post(`/jobs/${fx.jobA}/move`, { ...move, locationId: fx.locB });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/All locations/);
    expect(await prisma.system.job.findUniqueOrThrow({ where: { id: fx.jobA } })).toMatchObject({ locationId: fx.locA });
  });

  it("refuses when parts came off the old shop's shelf, or the invoice is already in QuickBooks", async () => {
    const owner = await loginAs(app, EMAILS.owner);
    const item = await prisma.system.catalogItem.create({ data: { kind: 'PART', code: 'P-1', name: 'Part', defaultPriceCents: 100, trackInventory: true } });
    await prisma.system.stockMovement.create({
      data: { locationId: fx.locA, itemId: item.id, type: 'JOB', quantity: -1, valueCents: -100, jobId: fx.jobA, createdById: fx.owner },
    });
    let res = await owner.post(`/jobs/${fx.jobA}/move`, { ...move, locationId: fx.locB });
    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/taken from Alpha's stock/);

    // Put back (as reopening the job does): nothing left used, so stock no longer stops it.
    await prisma.system.stockMovement.create({
      data: { locationId: fx.locA, itemId: item.id, type: 'JOB', quantity: 1, valueCents: 100, jobId: fx.jobA, createdById: fx.owner },
    });
    await prisma.system.quickBooksSync.create({
      data: { realmId: 'r1', locationId: fx.locA, entityType: 'Invoice', entityId: fx.invoiceA, action: 'send', label: 'Invoice #1', status: 'SENT' },
    });
    res = await owner.post(`/jobs/${fx.jobA}/move`, { ...move, locationId: fx.locB });
    expect(res.status).toBe(409);
    expect(res.body.message).toBe("Invoice #1 is already in QuickBooks under Alpha, so the job can't be moved.");
    expect(await prisma.system.auditLog.count({ where: { action: 'move' } })).toBe(0);
  });
});
