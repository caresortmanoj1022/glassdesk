import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { PrismaService } from '../src/prisma/prisma.service';
import { EMAILS, seedFixtures, type Fixtures } from './fixtures';
import { createApp, loginAs } from './helpers';

let app: INestApplication;
let prisma: PrismaService;
let fx: Fixtures;
let retail: string;
let dealer: string;

beforeAll(async () => {
  ({ app, prisma } = await createApp());
});
beforeEach(async () => {
  fx = await seedFixtures(prisma.system);
  retail = (await prisma.system.priceTier.create({ data: { code: 'RETAIL', name: 'Retail', isDefault: true } })).id;
  dealer = (await prisma.system.priceTier.create({ data: { code: 'DEALER', name: 'Dealer', sortOrder: 1 } })).id;
});
afterAll(async () => {
  await app.close();
});

describe('price list items', () => {
  it('owner creates a service with a dealer price; it is normalised and audited', async () => {
    const c = await loginAs(app, EMAILS.owner);
    const res = await c.post('/catalog/items', {
      kind: 'SERVICE',
      code: ' ws-std ',
      name: 'Windshield replacement',
      defaultPriceCents: 38900,
      prices: [{ priceTierId: dealer, priceCents: 34900 }],
    });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ code: 'WS-STD', taxable: true, isActive: true, unit: 'each' });
    expect(res.body.prices).toEqual([{ priceTierId: dealer, priceCents: 34900 }]);
    const log = await prisma.system.auditLog.findFirst({ where: { entityType: 'CatalogItem', entityId: res.body.id } });
    expect(log).toMatchObject({ action: 'create', userId: fx.owner });
  });

  it('managers and technicians can read the price list but not change it', async () => {
    const owner = await loginAs(app, EMAILS.owner);
    const item = (await owner.post('/catalog/items', { kind: 'PART', code: 'P-1', name: 'Glass', defaultPriceCents: 100 })).body;
    for (const email of [EMAILS.managerA, EMAILS.techA]) {
      const c = await loginAs(app, email);
      expect((await c.get('/catalog/items')).status).toBe(200);
      expect((await c.post('/catalog/items', { kind: 'PART', code: 'P-2', name: 'Glass', defaultPriceCents: 100 })).status).toBe(403);
      expect((await c.patch(`/catalog/items/${item.id}`, { defaultPriceCents: 1 })).status).toBe(403);
      expect((await c.delete(`/catalog/items/${item.id}`)).status).toBe(403);
      expect((await c.post('/catalog/price-tiers', { code: 'X', name: 'X' })).status).toBe(403);
    }
  });

  it('rejects duplicate codes, negative or fractional prices, and unknown price levels', async () => {
    const c = await loginAs(app, EMAILS.owner);
    expect((await c.post('/catalog/items', { kind: 'PART', code: 'P-1', name: 'A', defaultPriceCents: 100 })).status).toBe(201);
    expect((await c.post('/catalog/items', { kind: 'PART', code: 'p-1', name: 'B', defaultPriceCents: 100 })).status).toBe(409);
    expect((await c.post('/catalog/items', { kind: 'PART', code: 'P-2', name: 'B', defaultPriceCents: -1 })).status).toBe(400);
    expect((await c.post('/catalog/items', { kind: 'PART', code: 'P-2', name: 'B', defaultPriceCents: 12.5 })).status).toBe(400);
    const bad = await c.post('/catalog/items', {
      kind: 'PART',
      code: 'P-2',
      name: 'B',
      defaultPriceCents: 100,
      prices: [{ priceTierId: fx.customer, priceCents: 90 }],
    });
    expect(bad.status).toBe(400);
  });

  it('updating prices replaces the overrides, and search finds by code or name', async () => {
    const c = await loginAs(app, EMAILS.owner);
    const item = (
      await c.post('/catalog/items', { kind: 'SERVICE', code: 'CHIP-1', name: 'Rock chip repair', defaultPriceCents: 5900, prices: [{ priceTierId: dealer, priceCents: 5000 }] })
    ).body;
    const upd = await c.patch(`/catalog/items/${item.id}`, { prices: [{ priceTierId: retail, priceCents: 6100 }] });
    expect(upd.status).toBe(200);
    expect(upd.body.prices).toEqual([{ priceTierId: retail, priceCents: 6100 }]);

    expect((await c.get('/catalog/items?q=chip')).body.items).toHaveLength(1);
    expect((await c.get('/catalog/items?q=rock')).body.items).toHaveLength(1);
    expect((await c.get('/catalog/items?kind=PART')).body.items).toHaveLength(0);
  });

  it('deletes and restores; a deleted code cannot be reused', async () => {
    const c = await loginAs(app, EMAILS.owner);
    const item = (await c.post('/catalog/items', { kind: 'PART', code: 'P-9', name: 'Glass', defaultPriceCents: 100 })).body;
    expect((await c.delete(`/catalog/items/${item.id}`)).status).toBe(204);
    expect((await c.get('/catalog/items')).body.items).toHaveLength(0);
    expect((await c.get('/catalog/items?includeDeleted=true')).body.items).toHaveLength(1);
    const again = await c.post('/catalog/items', { kind: 'PART', code: 'P-9', name: 'Glass', defaultPriceCents: 100 });
    expect(again.status).toBe(409);
    expect(again.body.message).toMatch(/Restore it/);
    const restored = await c.post(`/catalog/items/${item.id}/restore`);
    expect(restored.status).toBe(200);
    expect(restored.body).toMatchObject({ deletedAt: null, isActive: true });
  });
});

describe('price levels', () => {
  it('keeps exactly one default and protects levels in use', async () => {
    const c = await loginAs(app, EMAILS.owner);
    const fleet = await c.post('/catalog/price-tiers', { code: 'fleet', name: 'Fleet', isDefault: true });
    expect(fleet.status).toBe(201);
    expect(fleet.body).toMatchObject({ code: 'FLEET', isDefault: true });
    const tiers = (await c.get('/catalog/price-tiers')).body as { id: string; isDefault: boolean }[];
    expect(tiers.filter((t) => t.isDefault).map((t) => t.id)).toEqual([fleet.body.id]);

    expect((await c.delete(`/catalog/price-tiers/${fleet.body.id}`)).status).toBe(409);
    expect((await c.patch(`/catalog/price-tiers/${fleet.body.id}`, { isDefault: false })).status).toBe(400);

    await prisma.system.customer.update({ where: { id: fx.customer }, data: { priceTierId: dealer } });
    const inUse = await c.delete(`/catalog/price-tiers/${dealer}`);
    expect(inUse.status).toBe(409);
    expect(inUse.body.message).toMatch(/1 customer/);
    expect((await c.delete(`/catalog/price-tiers/${retail}`)).status).toBe(204);
    expect((await c.post(`/catalog/price-tiers/${retail}/restore`)).status).toBe(200);
  });
});

describe('tax rates and disclaimers', () => {
  it('owner edits a tax rate; a rate used by a location cannot be switched off', async () => {
    const c = await loginAs(app, EMAILS.owner);
    expect((await c.patch(`/catalog/tax-rates/${fx.taxRate}`, { rateBps: 600 })).body).toMatchObject({ rateBps: 600, locationCount: 2 });
    expect((await c.patch(`/catalog/tax-rates/${fx.taxRate}`, { isActive: false })).status).toBe(409);
    expect((await c.patch(`/catalog/tax-rates/${fx.taxRate}`, { rateBps: 10001 })).status).toBe(400);
    const m = await loginAs(app, EMAILS.managerA);
    expect((await m.patch(`/catalog/tax-rates/${fx.taxRate}`, { rateBps: 0 })).status).toBe(403);
  });

  it('the business default disclaimer cannot be deleted', async () => {
    const c = await loginAs(app, EMAILS.owner);
    const d = (await c.post('/catalog/disclaimers', { name: 'Warranty', body: 'Lifetime warranty against leaks.' })).body;
    await prisma.system.businessSettings.update({ where: { id: 1 }, data: { defaultDisclaimerId: d.id } });
    expect((await c.get('/catalog/disclaimers')).body[0]).toMatchObject({ isBusinessDefault: true });
    expect((await c.delete(`/catalog/disclaimers/${d.id}`)).status).toBe(409);
    const other = (await c.post('/catalog/disclaimers', { name: 'Chips', body: 'Repairs may still show.' })).body;
    expect((await c.delete(`/catalog/disclaimers/${other.id}`)).status).toBe(204);
  });
});
