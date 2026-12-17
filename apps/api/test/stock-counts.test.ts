import type { INestApplication } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { PrismaService } from '../src/prisma/prisma.service';
import { EMAILS, seedFixtures, type Fixtures } from './fixtures';
import { createApp, loginAs } from './helpers';

let app: INestApplication;
let prisma: PrismaService;
let fx: Fixtures;
let glass: string;
let clips: string;

beforeAll(async () => {
  ({ app, prisma } = await createApp());
});
beforeEach(async () => {
  fx = await seedFixtures(prisma.system);
  const mk = (code: string, name: string, trackInventory = true, deletedAt: Date | null = null) =>
    prisma.system.catalogItem.create({ data: { kind: 'PART', code, name, defaultPriceCents: 10000, trackInventory, deletedAt } });
  glass = (await mk('GL1', 'Windshield')).id;
  clips = (await mk('CL1', 'Moulding clips')).id;
  await mk('NT1', 'Not tracked', false);
  await mk('OLD1', 'Deleted part', true, new Date());
});
afterAll(async () => {
  await app.close();
});

const receive = (itemId: string, quantity: number, unitCostCents: number, locationId?: string) => ({ itemId, reason: 'RECEIVED', quantity, unitCostCents, locationId });

async function completeJobUsing(itemId: string, qty: string) {
  const job = await prisma.system.job.create({
    data: {
      number: 100 + Math.floor(Math.random() * 1000),
      locationId: fx.locA,
      customerId: fx.customer,
      createdById: fx.owner,
      status: 'IN_PROGRESS',
      lines: {
        create: [
          {
            sortOrder: 0,
            kind: 'PART',
            catalogItemId: itemId,
            description: 'Part',
            quantity: new Prisma.Decimal(qty),
            unitPriceCents: 10000,
            taxable: true,
            taxRateBps: 500,
            lineSubtotalCents: 10000,
            lineTaxCents: 500,
            lineTotalCents: 10500,
          },
        ],
      },
    },
  });
  return job.id;
}

const line = (count: { lines: { itemId: string }[] }, itemId: string) => count.lines.find((l) => l.itemId === itemId);

describe('stock counts', () => {
  it('counts, compares with the system as it is when posted, and writes only the differences', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    await a.post('/stock/adjustments', receive(glass, 10, 5000));
    await a.post('/stock/adjustments', receive(clips, 4, 2500));

    let res = await a.post('/stock/counts', { note: 'Year end' });
    expect(res.status).toBe(201);
    const id = res.body.id;
    expect(res.body).toMatchObject({ number: 1, status: 'OPEN', locationId: fx.locA, note: 'Year end', lineCount: 2, countedCount: 0, createdBy: 'Manager A' });
    expect(res.body.lines.map((l: { code: string }) => l.code)).toEqual(['CL1', 'GL1']);
    expect((await a.post('/stock/counts', {})).status).toBe(409);

    res = await a.put(`/stock/counts/${id}/lines`, { lines: [{ itemId: glass, counted: '8' }] });
    expect(res.status).toBe(200);
    expect(line(res.body, glass)).toMatchObject({ expected: 10, counted: 8, difference: -2, valueCents: -10000, countedBy: 'Manager A' });
    expect(line(res.body, clips)).toMatchObject({ expected: 4, counted: null, difference: null });
    expect(res.body.countedCount).toBe(1);

    // A job uses one while the count is open: the difference follows the system.
    const job = await completeJobUsing(glass, '1');
    await a.post(`/jobs/${job}/status`, { to: 'COMPLETED' });
    expect(line((await a.get(`/stock/counts/${id}`)).body, glass)).toMatchObject({ expected: 9, difference: -1 });

    res = await a.post(`/stock/counts/${id}/post`, {});
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'POSTED', postedBy: 'Manager A' });
    expect(line(res.body, glass)).toMatchObject({ expected: 9, counted: 8, difference: -1, valueCents: -5000 });
    expect(line(res.body, clips)).toMatchObject({ expected: null, counted: null, difference: null });

    const s = (await a.get(`/stock/items/${glass}`)).body;
    expect(s).toMatchObject({ onHand: 8, valueCents: 40000 });
    expect(s.movements[0]).toMatchObject({ type: 'COUNT', label: 'Stock count', quantity: -1, valueCents: -5000, count: { id, number: 1 }, job: null });
    expect((await a.get(`/stock/items/${clips}`)).body).toMatchObject({ onHand: 4 });

    expect((await a.put(`/stock/counts/${id}/lines`, { lines: [{ itemId: glass, counted: 1 }] })).status).toBe(409);
    expect((await a.post(`/stock/counts/${id}/post`, {})).status).toBe(409);
    expect((await a.post(`/stock/counts/${id}/cancel`, {})).status).toBe(409);
    expect(await prisma.system.stockMovement.count({ where: { countId: id } })).toBe(1);
    expect((await prisma.system.auditLog.findMany({ where: { entityType: 'StockCount' }, orderBy: { occurredAt: 'asc' } })).map((x) => x.action)).toEqual([
      'create',
      'count',
      'post',
    ]);

    // Now a new count can start, with the next number.
    expect((await a.post('/stock/counts', {})).body).toMatchObject({ number: 2, status: 'OPEN' });
    expect((await a.get('/stock/counts')).body.map((c: { number: number }) => c.number)).toEqual([2, 1]);
    expect((await a.get('/stock/counts?status=POSTED')).body).toHaveLength(1);
  });

  it('values stock found at the average cost, posts nothing for parts that match, and can be cancelled', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    await a.post('/stock/adjustments', receive(glass, 2, 6000));
    await a.post('/stock/adjustments', receive(clips, 5, 100));

    let id = (await a.post('/stock/counts', {})).body.id;
    expect((await a.post(`/stock/counts/${id}/post`, {})).status).toBe(400); // nothing counted yet
    await a.put(`/stock/counts/${id}/lines`, { lines: [{ itemId: glass, counted: 3 }, { itemId: clips, counted: '5' }] });
    let res = await a.put(`/stock/counts/${id}/lines`, { lines: [{ itemId: clips, counted: '' }] });
    expect(line(res.body, clips)).toMatchObject({ counted: null, countedBy: null });
    await a.put(`/stock/counts/${id}/lines`, { lines: [{ itemId: clips, counted: 5 }] });
    res = await a.post(`/stock/counts/${id}/post`, {});
    expect(line(res.body, glass)).toMatchObject({ expected: 2, difference: 1, valueCents: 6000 });
    expect(line(res.body, clips)).toMatchObject({ expected: 5, difference: 0, valueCents: 0 });
    expect(await prisma.system.stockMovement.count({ where: { countId: id } })).toBe(1);
    expect((await a.get(`/stock/items/${glass}`)).body).toMatchObject({ onHand: 3, valueCents: 18000 });

    id = (await a.post('/stock/counts', {})).body.id;
    await a.put(`/stock/counts/${id}/lines`, { lines: [{ itemId: glass, counted: 0 }] });
    res = await a.post(`/stock/counts/${id}/cancel`, {});
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('CANCELLED');
    expect((await a.get(`/stock/items/${glass}`)).body).toMatchObject({ onHand: 3 });
    expect((await a.post(`/stock/counts/${id}/post`, {})).status).toBe(409);
  });

  it('refuses counts that do not make sense', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    const id = (await a.post('/stock/counts', {})).body.id;
    const deleted = await prisma.system.catalogItem.findFirstOrThrow({ where: { code: 'OLD1' } });
    expect((await a.put(`/stock/counts/${id}/lines`, { lines: [{ itemId: glass, counted: -1 }] })).status).toBe(400);
    expect((await a.put(`/stock/counts/${id}/lines`, { lines: [{ itemId: glass, counted: '1.2345' }] })).status).toBe(400);
    expect((await a.put(`/stock/counts/${id}/lines`, { lines: [{ itemId: deleted.id, counted: 1 }] })).status).toBe(400);
    expect((await a.put(`/stock/counts/${id}/lines`, { lines: [{ itemId: glass, counted: 1 }, { itemId: glass, counted: 2 }] })).status).toBe(400);
    expect((await a.put(`/stock/counts/${id}/lines`, { lines: [] })).status).toBe(400);
  });
});

describe('stock counts by location and role', () => {
  it("keeps each location's counts apart; the owner viewing all must pick a location", async () => {
    const a = await loginAs(app, EMAILS.managerA);
    const id = (await a.post('/stock/counts', {})).body.id;
    // Another location is not one this manager can see.
    expect((await a.post('/stock/counts', { locationId: fx.locB })).status).toBe(400);

    const b = await loginAs(app, EMAILS.managerB);
    expect((await b.get(`/stock/counts/${id}`)).status).toBe(404);
    expect((await b.put(`/stock/counts/${id}/lines`, { lines: [{ itemId: glass, counted: 1 }] })).status).toBe(404);
    expect((await b.post(`/stock/counts/${id}/post`, {})).status).toBe(404);
    expect((await b.get('/stock/counts')).body).toEqual([]);
    // Each location can have its own open count.
    expect((await b.post('/stock/counts', {})).status).toBe(201);

    const owner = await loginAs(app, EMAILS.owner);
    await owner.put('/auth/session/location', { locationId: null });
    expect((await owner.post('/stock/counts', {})).status).toBe(400);
    expect((await owner.post('/stock/counts', { locationId: fx.locB })).status).toBe(409);
    expect((await owner.get('/stock/counts')).body.map((c: { locationCode: string }) => c.locationCode).sort()).toEqual(['AAA', 'BBB']);
  });

  it('technicians can look at counts but not change them; the shared iPad cannot see them', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    const id = (await a.post('/stock/counts', {})).body.id;
    const t = await loginAs(app, EMAILS.techA);
    expect((await t.get(`/stock/counts/${id}`)).status).toBe(200);
    expect((await t.post('/stock/counts', {})).status).toBe(403);
    expect((await t.put(`/stock/counts/${id}/lines`, { lines: [{ itemId: glass, counted: 1 }] })).status).toBe(403);
    expect((await t.post(`/stock/counts/${id}/post`, {})).status).toBe(403);
    expect((await t.post(`/stock/counts/${id}/cancel`, {})).status).toBe(403);
    const d = await loginAs(app, EMAILS.deviceA);
    expect((await d.get('/stock/counts')).status).toBe(403);
  });
});
