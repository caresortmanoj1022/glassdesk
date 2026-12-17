import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { PrismaService } from '../src/prisma/prisma.service';
import { EMAILS, seedFixtures, type Fixtures } from './fixtures';
import { createApp, loginAs, type Client as TestClient } from './helpers';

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
  const mk = (code: string, trackInventory = true) =>
    prisma.system.catalogItem.create({ data: { kind: 'PART', code, name: code, defaultPriceCents: 10000, trackInventory } });
  glass = (await mk('GL1')).id;
  clips = (await mk('CL1')).id;
});
afterAll(async () => {
  await app.close();
});

async function ownerAll(): Promise<TestClient> {
  const owner = await loginAs(app, EMAILS.owner);
  await owner.put('/auth/session/location', { locationId: null });
  return owner;
}
const receive = (c: TestClient, itemId: string, quantity: number, unitCostCents: number, locationId: string) =>
  c.post('/stock/adjustments', { itemId, reason: 'RECEIVED', quantity, unitCostCents, locationId });
const level = async (c: TestClient, itemId: string, locationId: string) =>
  ((await c.get(`/stock/items/${itemId}`)).body.levels as { locationId: string; onHand: number; valueCents: number }[]).find((l) => l.locationId === locationId);

describe('stock transfers', () => {
  it('moves parts between locations at cost, keeping the total value, and shows them in each history', async () => {
    const o = await ownerAll();
    await receive(o, glass, 4, 5000, fx.locA);
    await receive(o, clips, 10, 100, fx.locA);

    let res = await o.post('/stock/transfers', {
      fromLocationId: fx.locA,
      toLocationId: fx.locB,
      lines: [{ itemId: glass, quantity: 3 }, { itemId: clips, quantity: '2.5' }],
      note: 'Van run',
    });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      number: 1,
      from: { id: fx.locA, code: 'AAA' },
      to: { id: fx.locB, code: 'BBB' },
      note: 'Van run',
      createdBy: 'Owner',
      valueCents: 15250,
      lines: [
        { code: 'CL1', quantity: 2.5, valueCents: 250 },
        { code: 'GL1', quantity: 3, valueCents: 15000 },
      ],
    });
    const id = res.body.id;
    expect(await level(o, glass, fx.locA)).toMatchObject({ onHand: 1, valueCents: 5000 });
    expect(await level(o, glass, fx.locB)).toMatchObject({ onHand: 3, valueCents: 15000 });
    const history = (await o.get(`/stock/items/${glass}`)).body.movements;
    expect(history.slice(0, 2).map((m: { label: string; quantity: number; transfer: { number: number } }) => [m.label, m.quantity, m.transfer.number])).toEqual(
      expect.arrayContaining([
        ['Sent to Bravo', -3, 1],
        ['Received from Alpha', 3, 1],
      ]),
    );

    // Back the other way, at Bravo's own average cost: the total value never changes.
    await receive(o, glass, 1, 9000, fx.locB); // Bravo: 4 at $240 → $60 each
    res = await o.post('/stock/transfers', { fromLocationId: fx.locB, toLocationId: fx.locA, lines: [{ itemId: glass, quantity: 2 }] });
    expect(res.body).toMatchObject({ number: 2, valueCents: 12000 });
    expect(await level(o, glass, fx.locA)).toMatchObject({ onHand: 3, valueCents: 17000 });
    expect(await level(o, glass, fx.locB)).toMatchObject({ onHand: 2, valueCents: 12000 });
    expect((await o.get(`/stock/items/${glass}`)).body).toMatchObject({ onHand: 5, valueCents: 29000 });

    expect((await o.get('/stock/transfers')).body.map((t: { number: number }) => t.number)).toEqual([2, 1]);
    expect((await o.get(`/stock/transfers/${id}`)).body.number).toBe(1);
    expect(await prisma.system.auditLog.count({ where: { entityType: 'StockTransfer', entityId: id } })).toBe(2);
  });

  it('refuses transfers that do not make sense, and writes nothing when one part fails', async () => {
    const o = await ownerAll();
    await receive(o, glass, 2, 5000, fx.locA);
    const send = (lines: unknown[], to = fx.locB) => o.post('/stock/transfers', { fromLocationId: fx.locA, toLocationId: to, lines });

    const tooMany = await send([{ itemId: glass, quantity: 1 }, { itemId: clips, quantity: 1 }]);
    expect(tooMany.status).toBe(400);
    expect(tooMany.body.message).toContain('Only 0 of CL1 in stock at Alpha');
    expect((await send([{ itemId: glass, quantity: 1 }], fx.locA)).status).toBe(400);
    expect((await send([{ itemId: glass, quantity: 1 }, { itemId: glass, quantity: 1 }])).status).toBe(400);
    expect((await send([{ itemId: glass, quantity: 0 }])).status).toBe(400);
    expect((await send([])).status).toBe(400);
    const untracked = await prisma.system.catalogItem.create({ data: { kind: 'PART', code: 'NT', name: 'NT', defaultPriceCents: 1 } });
    expect((await send([{ itemId: untracked.id, quantity: 1 }])).status).toBe(400);

    expect(await prisma.system.stockTransfer.count()).toBe(0);
    expect(await prisma.system.stockMovement.count({ where: { type: 'TRANSFER' } })).toBe(0);
    // The number was not used up: the first real transfer is still #1.
    expect((await send([{ itemId: glass, quantity: 2 }])).body.number).toBe(1);
  });
});

describe('stock transfers by location and role', () => {
  it('needs both locations in view; each side can see the transfer; it can never be changed', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    const o = await ownerAll();
    await receive(o, glass, 2, 5000, fx.locA);
    const body = { fromLocationId: fx.locA, toLocationId: fx.locB, lines: [{ itemId: glass, quantity: 1 }] };
    const refused = await a.post('/stock/transfers', body);
    expect(refused.status).toBe(400);
    expect(refused.body.message).toContain('All locations');

    const id = (await o.post('/stock/transfers', body)).body.id;
    const b = await loginAs(app, EMAILS.managerB);
    expect((await b.get(`/stock/transfers/${id}`)).status).toBe(200);
    expect((await a.get('/stock/transfers')).body).toHaveLength(1);
    // Each manager sees only their own side of the movements.
    expect((await b.get(`/stock/items/${glass}`)).body.movements.map((m: { label: string }) => m.label)).toEqual(['Received from Alpha']);

    const t = await loginAs(app, EMAILS.techA);
    expect((await t.get('/stock/transfers')).status).toBe(200);
    expect((await t.post('/stock/transfers', body)).status).toBe(403);
    expect((await (await loginAs(app, EMAILS.deviceA)).get('/stock/transfers')).status).toBe(403);

    await expect(prisma.system.stockTransfer.updateMany({ data: { note: 'x' } })).rejects.toThrow(/append-only/);
    await expect(prisma.system.stockTransferLine.deleteMany({})).rejects.toThrow(/append-only/);
  });
});
