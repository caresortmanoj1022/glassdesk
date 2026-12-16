import type { INestApplication } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { PrismaService } from '../src/prisma/prisma.service';
import { EMAILS, seedFixtures, type Fixtures } from './fixtures';
import { createApp, loginAs } from './helpers';

let app: INestApplication;
let prisma: PrismaService;
let fx: Fixtures;
let part: string;

beforeAll(async () => {
  ({ app, prisma } = await createApp());
});
beforeEach(async () => {
  fx = await seedFixtures(prisma.system);
  part = (
    await prisma.system.catalogItem.create({
      data: { kind: 'PART', code: 'FW1234', name: 'Windshield, 2020 Ford F-150', defaultPriceCents: 40000, trackInventory: true },
    })
  ).id;
});
afterAll(async () => {
  await app.close();
});

const adjust = (reason: string, quantity: string | number, extra: Record<string, unknown> = {}) => ({ itemId: part, reason, quantity, ...extra });

/** A job at a location with `qty` of the part on it, ready to be completed. */
async function jobWithPart(qty: string, locationId = fx.locA): Promise<string> {
  const job = await prisma.system.job.create({
    data: {
      number: 50 + Math.floor(Math.random() * 1000),
      locationId,
      customerId: fx.customer,
      createdById: fx.owner,
      status: 'IN_PROGRESS',
      lines: {
        create: [
          {
            sortOrder: 0,
            kind: 'PART',
            catalogItemId: part,
            description: 'Windshield',
            quantity: new Prisma.Decimal(qty),
            unitPriceCents: 40000,
            taxable: true,
            taxRateBps: 500,
            lineSubtotalCents: 40000,
            lineTaxCents: 2000,
            lineTotalCents: 42000,
          },
        ],
      },
    },
  });
  return job.id;
}

describe('stock adjustments', () => {
  it('adds and removes stock, values it at average cost, and audits each change', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    let res = await a.post('/stock/adjustments', adjust('RECEIVED', 10, { unitCostCents: 5000, note: 'PO 1' }));
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ code: 'FW1234', onHand: 10, valueCents: 50000, avgCostCents: 5000, low: false });

    res = await a.post('/stock/adjustments', adjust('DAMAGED', -2));
    expect(res.body).toMatchObject({ onHand: 8, valueCents: 40000 });
    res = await a.post('/stock/adjustments', adjust('RECEIVED', '2', { unitCostCents: 8000 }));
    expect(res.body).toMatchObject({ onHand: 10, valueCents: 56000, avgCostCents: 5600 });
    res = await a.post('/stock/adjustments', adjust('CORRECTION', '-0.5'));
    expect(res.body).toMatchObject({ onHand: 9.5, valueCents: 53200 });

    expect(res.body.movements.map((m: { label: string; quantity: number; valueCents: number }) => [m.label, m.quantity, m.valueCents])).toEqual([
      ['Correction', -0.5, -2800],
      ['Received', 2, 16000],
      ['Damaged or broken', -2, -10000],
      ['Received', 10, 50000],
    ]);
    expect(res.body.movements[3]).toMatchObject({ note: 'PO 1', by: 'Manager A', job: null });
    expect(await prisma.system.auditLog.count({ where: { entityType: 'StockMovement', action: 'adjust' } })).toBe(4);
  });

  it('flags parts at or below their low-stock level, and below zero', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    await a.post('/stock/adjustments', adjust('RECEIVED', 3, { unitCostCents: 1000 }));
    const res = await a.put(`/stock/items/${part}/settings`, { minQuantity: '2' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ onHand: 3, low: false, levels: [expect.objectContaining({ minQuantity: 2 })] });
    expect((await a.get('/stock?low=true')).body).toEqual([]);

    await a.post('/stock/adjustments', adjust('DAMAGED', -1));
    expect((await a.get('/stock?low=true')).body).toEqual([expect.objectContaining({ itemId: part, onHand: 2, low: true })]);
    expect((await a.get('/stock?q=f-150')).body).toHaveLength(1);
    expect((await a.get('/stock?q=nothing-like-it')).body).toHaveLength(0);

    await a.put(`/stock/items/${part}/settings`, { minQuantity: 0 });
    expect((await a.get('/stock?low=true')).body).toEqual([]);
    await a.post('/stock/adjustments', adjust('DAMAGED', -3));
    // 2 in stock at $10, 3 taken: $20 from stock and $10 for the one that was not there.
    expect((await a.get(`/stock/items/${part}`)).body).toMatchObject({ onHand: -1, valueCents: -1000, low: true, avgCostCents: null });
    expect(await prisma.system.auditLog.count({ where: { entityType: 'StockSetting' } })).toBe(2);
  });

  it('refuses adjustments that do not make sense', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    expect((await a.post('/stock/adjustments', adjust('RECEIVED', -1, { unitCostCents: 100 }))).status).toBe(400);
    expect((await a.post('/stock/adjustments', adjust('RECEIVED', 1))).status).toBe(400);
    expect((await a.post('/stock/adjustments', adjust('DAMAGED', 1))).status).toBe(400);
    expect((await a.post('/stock/adjustments', adjust('CORRECTION', 0))).status).toBe(400);
    expect((await a.post('/stock/adjustments', adjust('CORRECTION', '1.2345'))).status).toBe(400);
    expect((await a.put(`/stock/items/${part}/settings`, { minQuantity: -1 })).status).toBe(400);
    const service = await prisma.system.catalogItem.create({ data: { kind: 'SERVICE', code: 'LAB', name: 'Labour', defaultPriceCents: 100 } });
    expect((await a.post('/stock/adjustments', { ...adjust('CORRECTION', 1), itemId: service.id })).status).toBe(404);
    expect((await a.get(`/stock/items/${service.id}`)).status).toBe(404);
    expect(await prisma.system.stockMovement.count()).toBe(0);
  });
});

describe('stock by location and role', () => {
  it("keeps each location's stock apart; the owner sees both and must pick one to adjust", async () => {
    const a = await loginAs(app, EMAILS.managerA);
    await a.post('/stock/adjustments', adjust('RECEIVED', 4, { unitCostCents: 1000 }));
    expect((await a.post('/stock/adjustments', adjust('RECEIVED', 1, { unitCostCents: 1000, locationId: fx.locB }))).status).toBe(403);

    const b = await loginAs(app, EMAILS.managerB);
    expect((await b.get(`/stock/items/${part}`)).body).toMatchObject({ onHand: 0, movements: [], levels: [expect.objectContaining({ locationId: fx.locB })] });
    await b.post('/stock/adjustments', adjust('OPENING', 1, { unitCostCents: 3000 }));

    const owner = await loginAs(app, EMAILS.owner);
    await owner.put('/auth/session/location', { locationId: null });
    const all = (await owner.get(`/stock/items/${part}`)).body;
    expect(all).toMatchObject({ onHand: 5, valueCents: 7000 });
    expect(all.levels).toHaveLength(2);
    expect(all.movements).toHaveLength(2);
    expect((await owner.post('/stock/adjustments', adjust('DAMAGED', -1))).status).toBe(400);
    expect((await owner.post('/stock/adjustments', adjust('DAMAGED', -1, { locationId: fx.locB }))).status).toBe(201);
  });

  it('technicians can look but not change; the shared iPad cannot see stock', async () => {
    const t = await loginAs(app, EMAILS.techA);
    expect((await t.get('/stock')).status).toBe(200);
    expect((await t.post('/stock/adjustments', adjust('RECEIVED', 1, { unitCostCents: 1 }))).status).toBe(403);
    expect((await t.put(`/stock/items/${part}/settings`, { minQuantity: 1 })).status).toBe(403);
    const d = await loginAs(app, EMAILS.deviceA);
    expect((await d.get('/stock')).status).toBe(403);
  });
});

describe('jobs use up their parts', () => {
  it('takes parts out when a job is completed and puts them back at the same value when it is reopened', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    await a.post('/stock/adjustments', adjust('RECEIVED', 2, { unitCostCents: 10000 }));
    await a.post('/stock/adjustments', adjust('RECEIVED', 2, { unitCostCents: 20000 }));
    const job = await jobWithPart('3');

    expect((await a.post(`/jobs/${job}/status`, { to: 'COMPLETED' })).status).toBe(200);
    let s = (await a.get(`/stock/items/${part}`)).body;
    expect(s).toMatchObject({ onHand: 1, valueCents: 15000 });
    expect(s.movements[0]).toMatchObject({ type: 'JOB', label: 'Used on job', quantity: -3, valueCents: -45000, job: { id: job } });

    // Stock moves on before the job is reopened; the parts come back at what they cost the job.
    await a.post('/stock/adjustments', adjust('RECEIVED', 1, { unitCostCents: 99900 }));
    await a.post(`/jobs/${job}/status`, { to: 'IN_PROGRESS' });
    s = (await a.get(`/stock/items/${part}`)).body;
    expect(s).toMatchObject({ onHand: 5, valueCents: 15000 + 99900 + 45000 });
    expect(s.movements[0]).toMatchObject({ label: 'Job reopened', quantity: 3, valueCents: 45000 });

    await a.post(`/jobs/${job}/status`, { to: 'COMPLETED' });
    expect((await a.get(`/stock/items/${part}`)).body).toMatchObject({ onHand: 2 });
    expect(await prisma.system.stockMovement.count({ where: { jobId: job } })).toBe(3);
    expect(await prisma.system.auditLog.count({ where: { entityType: 'Job', entityId: job, action: 'stock' } })).toBe(3);
  });

  it('lets a technician complete a job with no stock: the level goes below zero and shows as low', async () => {
    const t = await loginAs(app, EMAILS.techA);
    const job = await jobWithPart('1');
    expect((await t.post(`/jobs/${job}/status`, { to: 'COMPLETED' })).status).toBe(200);
    const s = (await t.get(`/stock/items/${part}`)).body;
    expect(s).toMatchObject({ onHand: -1, low: true, movements: [expect.objectContaining({ by: 'Tech A' })] });
  });

  it('ignores lines that are not stock parts, and jobs that are not completed', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    await prisma.system.catalogItem.update({ where: { id: part }, data: { trackInventory: false } });
    const job = await jobWithPart('1');
    await a.post(`/jobs/${job}/status`, { to: 'COMPLETED' });
    await prisma.system.catalogItem.update({ where: { id: part }, data: { trackInventory: true } });
    const other = await jobWithPart('1');
    await a.post(`/jobs/${other}/status`, { to: 'SCHEDULED' });
    expect(await prisma.system.stockMovement.count()).toBe(0);
  });
});
