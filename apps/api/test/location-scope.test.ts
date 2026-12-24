import type { INestApplication } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ROLE_PERMISSIONS, type Role } from '@glassdesk/shared';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { runWithContext, type AuthContext, type LocationIds } from '../src/context/request-context';
import { GLOBAL_MODELS, LocationScopeError, SCOPES, SYSTEM_ONLY } from '../src/prisma/location-scope';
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

function as<T>(userId: string, role: Role, permitted: LocationIds, active: string | null, fn: () => Promise<T>) {
  const auth: AuthContext = {
    sessionId: 'test',
    userId,
    actingUserId: null,
    role,
    effectiveRole: role,
    permissions: ROLE_PERMISSIONS[role],
    permittedLocationIds: permitted,
    activeLocationId: active,
    scopeLocationIds: active ? [active] : permitted,
  };
  // Prisma queries are lazy: await inside the context, or they run after it has closed.
  return runWithContext({ requestId: 'test', auth }, async () => await fn());
}
const asManagerA = <T>(fn: () => Promise<T>) => as(fx.managerA, 'MANAGER', [fx.locA], fx.locA, fn);
const asOwnerAll = <T>(fn: () => Promise<T>) => as(fx.owner, 'OWNER', 'ALL', null, fn);

describe('scoped client (central location filter)', () => {
  it('classifies every model as scoped, global or system-only', () => {
    for (const model of Prisma.dmmf.datamodel.models) {
      const classified = [model.name in SCOPES, GLOBAL_MODELS.has(model.name), SYSTEM_ONLY.has(model.name)].filter(Boolean);
      expect(classified, `${model.name} must be in exactly one of SCOPES / GLOBAL_MODELS / SYSTEM_ONLY`).toHaveLength(1);
      if (model.fields.some((f) => f.name === 'locationId') && model.name !== 'Session') {
        expect(model.name in SCOPES, `${model.name} has locationId but is not scoped`).toBe(true);
      }
    }
  });

  it('fails closed without an authenticated context', async () => {
    await expect(prisma.db.job.findMany()).rejects.toBeInstanceOf(LocationScopeError);
    await expect(prisma.db.customer.findMany()).rejects.toBeInstanceOf(LocationScopeError);
  });

  it('filters reads to the allowed locations', async () => {
    const ids = await asManagerA(async () => ({
      jobs: (await prisma.db.job.findMany()).map((j) => j.id),
      invoices: (await prisma.db.invoice.findMany()).map((i) => i.id),
      payments: await prisma.db.payment.count(),
      allocations: await prisma.db.paymentAllocation.count(),
      lines: await prisma.db.jobLine.count(),
      notes: await prisma.db.jobNote.count(),
      audit: (await prisma.db.auditLog.findMany()).map((a) => a.locationId),
      jobB: await prisma.db.job.findUnique({ where: { id: fx.jobB } }),
      jobBFirst: await prisma.db.job.findFirst({ where: { id: fx.jobB } }),
      agg: await prisma.db.job.aggregate({ _sum: { totalCents: true } }),
    }));
    expect(ids.jobs).toEqual([fx.jobA]);
    expect(ids.invoices).toEqual([fx.invoiceA]);
    expect(ids.payments).toBe(0);
    expect(ids.allocations).toBe(0);
    expect(ids.lines).toBe(1);
    expect(ids.notes).toBe(1);
    expect(ids.audit).toEqual([fx.locA]);
    expect(ids.jobB).toBeNull();
    expect(ids.jobBFirst).toBeNull();
    expect(ids.agg._sum.totalCents).toBe(10500);
  });

  it('cannot update or delete another location\'s records', async () => {
    await asManagerA(async () => {
      await expect(prisma.db.job.update({ where: { id: fx.jobB }, data: { poNumber: 'HACK' } })).rejects.toMatchObject({ code: 'P2025' });
      expect((await prisma.db.job.updateMany({ data: { poNumber: 'ALL' } })).count).toBe(1);
      await expect(prisma.db.invoice.delete({ where: { id: fx.invoiceB } })).rejects.toMatchObject({ code: 'P2025' });
      expect((await prisma.db.jobNote.deleteMany({})).count).toBe(1);
    });
    const jobB = await prisma.system.job.findUniqueOrThrow({ where: { id: fx.jobB }, include: { notes: true } });
    expect(jobB.poNumber).toBeNull();
    expect(jobB.notes).toHaveLength(1);
    expect(await prisma.system.invoice.count()).toBe(2);
  });

  it('cannot create records at, or move records to, another location', async () => {
    await asManagerA(async () => {
      await expect(
        prisma.db.job.create({ data: { number: 99, locationId: fx.locB, customerId: fx.customer, createdById: fx.managerA } }),
      ).rejects.toBeInstanceOf(LocationScopeError);
      await expect(prisma.db.job.update({ where: { id: fx.jobA }, data: { locationId: fx.locB } })).rejects.toBeInstanceOf(LocationScopeError);
      await expect(
        prisma.db.jobNote.create({ data: { jobId: fx.jobB, authorId: fx.managerA, body: 'x' } }),
      ).rejects.toBeInstanceOf(LocationScopeError);
      await expect(
        prisma.db.userLocation.create({ data: { userId: fx.techA, locationId: fx.locB } }),
      ).rejects.toBeInstanceOf(LocationScopeError);
      await expect(
        prisma.db.location.create({ data: { code: 'NEW', name: 'New', defaultTaxRateId: fx.taxRate } }),
      ).rejects.toBeInstanceOf(LocationScopeError);
      // allowed at own location
      await prisma.db.jobNote.create({ data: { jobId: fx.jobA, authorId: fx.managerA, body: 'ok' } });
    });
    expect(await prisma.system.job.count()).toBe(2);
  });

  it('lets a transaction add children to a job it just created, and still blocks other locations', async () => {
    await asManagerA(async () => {
      await prisma.db.$transaction(async (tx) => {
        const job = await tx.job.create({ data: { number: 50, locationId: fx.locA, customerId: fx.customer, createdById: fx.managerA } });
        await tx.jobStatusChange.create({ data: { jobId: job.id, toStatus: 'QUOTE', changedById: fx.managerA } });
        await expect(
          tx.jobStatusChange.create({ data: { jobId: fx.jobB, toStatus: 'QUOTE', changedById: fx.managerA } }),
        ).rejects.toBeInstanceOf(LocationScopeError);
      });
    });
    // The new job and its history were written; nothing was written to the other location's job.
    expect(await prisma.system.jobStatusChange.count({ where: { job: { number: 50 } } })).toBe(1);
    expect(await prisma.system.jobStatusChange.count({ where: { jobId: fx.jobB } })).toBe(0);
  });

  it('filters list relations included from global models', async () => {
    const customer = await asManagerA(() =>
      prisma.db.customer.findUniqueOrThrow({
        where: { id: fx.customer },
        include: { jobs: { include: { notes: true } }, invoices: true, payments: true, _count: { select: { jobs: true } } },
      }),
    );
    expect(customer.jobs.map((j) => j.id)).toEqual([fx.jobA]);
    expect(customer.invoices.map((i) => i.id)).toEqual([fx.invoiceA]);
    expect(customer.payments).toHaveLength(0);
    expect(customer._count.jobs).toBe(1);
    await expect(asManagerA(() => prisma.db.customer.findMany({ include: { _count: true } }))).rejects.toBeInstanceOf(LocationScopeError);
  });

  it('rejects nested writes into scoped models from global models', async () => {
    await expect(
      asManagerA(() =>
        prisma.db.customer.create({
          data: { type: 'RETAIL', displayName: 'X', jobs: { create: { number: 50, locationId: fx.locB, createdById: fx.managerA } } },
        }),
      ),
    ).rejects.toBeInstanceOf(LocationScopeError);
  });

  it('keeps the audit log append-only and sessions system-only', async () => {
    await asOwnerAll(async () => {
      await expect(prisma.db.auditLog.updateMany({ data: { action: 'x' } })).rejects.toBeInstanceOf(LocationScopeError);
      await expect(prisma.db.auditLog.deleteMany({})).rejects.toBeInstanceOf(LocationScopeError);
      await expect(prisma.db.session.findMany()).rejects.toBeInstanceOf(LocationScopeError);
      await expect(prisma.db.user.findMany({ include: { sessions: true } })).rejects.toBeInstanceOf(LocationScopeError);
    });
    // and the database itself refuses, too
    await expect(prisma.system.auditLog.updateMany({ data: { action: 'x' } })).rejects.toThrow(/append-only/);
  });

  it("keeps the stock ledger per location and append-only, and stock settings per location", async () => {
    const item = await prisma.system.catalogItem.create({ data: { kind: 'PART', code: 'P-1', name: 'Part', defaultPriceCents: 100, trackInventory: true } });
    const move = (locationId: string) => ({ locationId, itemId: item.id, type: 'ADJUSTMENT' as const, quantity: 2, valueCents: 200, createdById: fx.owner });
    await prisma.system.stockMovement.createMany({ data: [move(fx.locA), move(fx.locB)] });
    await prisma.system.stockSetting.createMany({ data: [fx.locA, fx.locB].map((locationId) => ({ locationId, itemId: item.id, minQuantity: 1 })) });

    await asManagerA(async () => {
      expect(await prisma.db.stockMovement.findMany()).toEqual([expect.objectContaining({ locationId: fx.locA })]);
      expect(await prisma.db.stockSetting.findMany()).toEqual([expect.objectContaining({ locationId: fx.locA })]);
      expect(await prisma.db.catalogItem.findFirst({ where: { id: item.id }, include: { stockMovements: true } })).toMatchObject({
        stockMovements: [expect.objectContaining({ locationId: fx.locA })],
      });
      await expect(prisma.db.stockMovement.create({ data: move(fx.locB) })).rejects.toBeInstanceOf(LocationScopeError);
      await expect(
        prisma.db.stockSetting.create({ data: { locationId: fx.locB, itemId: item.id, minQuantity: 5 } }),
      ).rejects.toBeInstanceOf(LocationScopeError);
      await expect(prisma.db.stockMovement.updateMany({ data: { valueCents: 0 } })).rejects.toBeInstanceOf(LocationScopeError);
      await expect(prisma.db.stockMovement.deleteMany({})).rejects.toBeInstanceOf(LocationScopeError);
      await prisma.db.stockMovement.create({ data: move(fx.locA) });
    });
    await expect(prisma.system.stockMovement.updateMany({ data: { valueCents: 0 } })).rejects.toThrow(/append-only/);
    expect(await prisma.system.stockMovement.count()).toBe(3);
  });

  it('keeps stock counts and their lines per location', async () => {
    const item = await prisma.system.catalogItem.create({ data: { kind: 'PART', code: 'P-2', name: 'Part', defaultPriceCents: 100, trackInventory: true } });
    const [countA, countB] = await Promise.all(
      [fx.locA, fx.locB].map((locationId, i) =>
        prisma.system.stockCount.create({
          data: { number: i + 1, locationId, createdById: fx.owner, lines: { create: [{ itemId: item.id }] } },
        }),
      ),
    );

    await asManagerA(async () => {
      expect(await prisma.db.stockCount.findMany()).toEqual([expect.objectContaining({ id: countA!.id })]);
      expect(await prisma.db.stockCountLine.findMany()).toEqual([expect.objectContaining({ countId: countA!.id })]);
      expect(await prisma.db.catalogItem.findFirst({ where: { id: item.id }, include: { stockCountLines: true } })).toMatchObject({
        stockCountLines: [expect.objectContaining({ countId: countA!.id })],
      });
      await expect(
        prisma.db.stockCount.create({ data: { number: 9, locationId: fx.locB, createdById: fx.managerA } }),
      ).rejects.toBeInstanceOf(LocationScopeError);
      await expect(prisma.db.stockCountLine.create({ data: { countId: countB!.id, itemId: item.id } })).rejects.toBeInstanceOf(LocationScopeError);
      expect((await prisma.db.stockCountLine.updateMany({ data: { counted: 3 } })).count).toBe(1);
    });
    expect((await prisma.system.stockCountLine.findFirst({ where: { countId: countB!.id } }))?.counted).toBeNull();
  });

  it('shows a transfer to both of its locations, and lets only someone who sees both create one', async () => {
    const asManagerB = <T>(fn: () => Promise<T>) => as(fx.managerB, 'MANAGER', [fx.locB], fx.locB, fn);
    const t = await prisma.system.stockTransfer.create({
      data: { number: 1, fromLocationId: fx.locA, toLocationId: fx.locB, createdById: fx.owner },
    });
    const item = await prisma.system.catalogItem.create({ data: { kind: 'PART', code: 'P-3', name: 'Part', defaultPriceCents: 100, trackInventory: true } });
    await prisma.system.stockTransferLine.create({ data: { transferId: t.id, itemId: item.id, quantity: 1, valueCents: 100 } });

    expect(await asManagerA(() => prisma.db.stockTransfer.count())).toBe(1);
    expect(await asManagerB(() => prisma.db.stockTransferLine.count())).toBe(1);
    expect(await as(fx.owner, 'OWNER', 'ALL', fx.locA, () => prisma.db.stockTransfer.count())).toBe(1);
    const data = { number: 2, fromLocationId: fx.locB, toLocationId: fx.locA, createdById: fx.managerB };
    await expect(asManagerB(() => prisma.db.stockTransfer.create({ data }))).rejects.toBeInstanceOf(LocationScopeError);
    await expect(asManagerB(() => prisma.db.stockTransfer.updateMany({ data: { note: 'x' } }))).rejects.toBeInstanceOf(LocationScopeError);
    await expect(asManagerB(() => prisma.db.stockTransferLine.deleteMany({}))).rejects.toBeInstanceOf(LocationScopeError);
    await asOwnerAll(() => prisma.db.stockTransfer.create({ data }));
    expect(await prisma.system.stockTransfer.count()).toBe(2);
  });

  it('keeps purchase orders and their lines per location; suppliers are shared', async () => {
    const supplier = await prisma.system.supplier.create({ data: { name: 'Glass Supply Co' } });
    const item = await prisma.system.catalogItem.create({ data: { kind: 'PART', code: 'P-4', name: 'Part', defaultPriceCents: 100, trackInventory: true } });
    const [poA, poB] = await Promise.all(
      [fx.locA, fx.locB].map((locationId, i) =>
        prisma.system.purchaseOrder.create({
          data: { number: i + 1, locationId, supplierId: supplier.id, createdById: fx.owner, lines: { create: [{ sortOrder: 0, itemId: item.id, quantity: 1, unitCostCents: 100 }] } },
        }),
      ),
    );

    await asManagerA(async () => {
      expect(await prisma.db.supplier.count()).toBe(1);
      expect(await prisma.db.purchaseOrder.findMany()).toEqual([expect.objectContaining({ id: poA!.id })]);
      expect(await prisma.db.purchaseOrderLine.findMany()).toEqual([expect.objectContaining({ orderId: poA!.id })]);
      expect(await prisma.db.supplier.findFirst({ include: { orders: true } })).toMatchObject({ orders: [expect.objectContaining({ id: poA!.id })] });
      await expect(
        prisma.db.purchaseOrder.create({ data: { number: 9, locationId: fx.locB, supplierId: supplier.id, createdById: fx.managerA } }),
      ).rejects.toBeInstanceOf(LocationScopeError);
      await expect(
        prisma.db.purchaseOrderLine.create({ data: { orderId: poB!.id, sortOrder: 1, itemId: item.id, quantity: 1, unitCostCents: 1 } }),
      ).rejects.toBeInstanceOf(LocationScopeError);
      expect((await prisma.db.purchaseOrder.updateMany({ data: { note: 'A only' } })).count).toBe(1);
      expect((await prisma.db.purchaseOrderLine.deleteMany({})).count).toBe(1);
    });
    expect((await prisma.system.purchaseOrder.findUnique({ where: { id: poB!.id } }))?.note).toBeNull();
    expect(await prisma.system.purchaseOrderLine.count({ where: { orderId: poB!.id } })).toBe(1);
  });

  it('shows a shop its own QuickBooks connection and the business-wide one, never another shop\'s', async () => {
    const conn = (scope: string, locationId: string | null) => ({
      scope,
      locationId,
      realmId: `realm-${scope}`,
      environment: 'sandbox',
      accessToken: 'x',
      refreshToken: 'x',
      accessTokenExpiresAt: new Date(),
      refreshTokenExpiresAt: new Date(),
      connectedById: fx.owner,
    });
    const [business, , shopB] = await Promise.all([
      prisma.system.quickBooksConnection.create({ data: conn('business', null) }),
      prisma.system.quickBooksConnection.create({ data: conn(fx.locA, fx.locA) }),
      prisma.system.quickBooksConnection.create({ data: conn(fx.locB, fx.locB) }),
    ]);
    await asManagerA(async () => {
      const seen = await prisma.db.quickBooksConnection.findMany();
      expect(seen.map((c) => c.locationId).sort()).toEqual([fx.locA, null].sort());
      expect(await prisma.db.quickBooksConnection.findUnique({ where: { id: business.id } })).not.toBeNull();
      expect((await prisma.db.quickBooksConnection.deleteMany({ where: { id: shopB.id } })).count).toBe(0);
      await expect(
        prisma.db.quickBooksConnection.create({ data: { ...conn('other', fx.locA), realmId: 'r2' } }),
      ).rejects.toBeInstanceOf(LocationScopeError);
    });
    await asOwnerAll(async () => {
      expect(await prisma.db.quickBooksConnection.count()).toBe(3);
    });
  });

  it('keeps the QuickBooks sync log per location', async () => {
    const row = (locationId: string | null) => ({ realmId: 'r', locationId, entityType: 'Invoice', entityId: 'x', action: 'send', label: 'Invoice' });
    await prisma.system.quickBooksSync.createMany({ data: [row(fx.locA), row(fx.locB), row(null)] });
    await asManagerA(async () => {
      expect(await prisma.db.quickBooksSync.findMany()).toEqual([expect.objectContaining({ locationId: fx.locA })]);
      await expect(prisma.db.quickBooksSync.create({ data: row(fx.locB) })).rejects.toBeInstanceOf(LocationScopeError);
      expect((await prisma.db.quickBooksSync.updateMany({ data: { status: 'SENT' } })).count).toBe(1);
    });
    await asOwnerAll(async () => {
      expect(await prisma.db.quickBooksSync.count()).toBe(3);
    });
  });

  it('owner with "all locations" sees everything; with one location only that one', async () => {
    expect(await asOwnerAll(() => prisma.db.job.count())).toBe(2);
    expect(await as(fx.owner, 'OWNER', 'ALL', fx.locB, () => prisma.db.job.findMany())).toMatchObject([{ id: fx.jobB }]);
  });
});

describe('HTTP endpoints enforce location scoping', () => {
  it('a manager sees only their own location', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const list = await c.get('/locations');
    expect(list.body.map((l: { id: string }) => l.id)).toEqual([fx.locA]);
    expect((await c.get(`/locations/${fx.locB}`)).status).toBe(404);
    expect((await c.get(`/locations/${fx.locA}`)).status).toBe(200);
  });

  it('a manager cannot switch to another location', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    expect((await c.put('/auth/session/location', { locationId: fx.locB })).status).toBe(403);
    expect((await c.put('/auth/session/location', { locationId: null })).status).toBe(403);
    expect((await c.put('/auth/session/location', { locationId: fx.locA })).status).toBe(200);
  });

  it('a manager cannot edit locations at all', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    expect((await c.patch(`/locations/${fx.locA}`, { name: 'Renamed' })).status).toBe(403);
    expect((await c.patch(`/locations/${fx.locB}`, { name: 'Renamed' })).status).toBe(403);
  });

  it('a manager only reads and writes staff at their own location', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const users = await c.get('/users');
    expect(users.status).toBe(200);
    const emails = users.body.map((u: { email: string }) => u.email).sort();
    expect(emails).toEqual([EMAILS.deviceA, EMAILS.managerA, EMAILS.techA].sort());
    expect((await c.get(`/users/${fx.techB}`)).status).toBe(404);
    expect((await c.patch(`/users/${fx.techB}`, { name: 'Hacked' })).status).toBe(404);
    expect((await c.post(`/users/${fx.techB}/reset-password`, { newPassword: 'Hacked123456' })).status).toBe(404);
    expect((await c.delete(`/users/${fx.techB}`)).status).toBe(404);
    // cannot add own technician to another location, or create staff there
    expect((await c.put(`/users/${fx.techA}/locations`, { locationIds: [fx.locA, fx.locB] })).status).toBe(400);
    const created = await c.post('/users', {
      email: 'new.tech@test.local',
      name: 'New Tech',
      role: 'TECHNICIAN',
      password: 'Password123!',
      locationIds: [fx.locB],
    });
    expect([400, 403]).toContain(created.status);
    expect(await prisma.system.user.count({ where: { email: 'new.tech@test.local' } })).toBe(0);
    const techB = await prisma.system.user.findUniqueOrThrow({ where: { id: fx.techB }, include: { locations: true } });
    expect(techB.name).toBe('Tech B');
    expect(techB.locations.map((l) => l.locationId)).toEqual([fx.locB]);
  });

  it('a manager can create a technician at their location but not a manager or owner', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const ok = await c.post('/users', {
      email: 'new.tech@test.local',
      name: 'New Tech',
      role: 'TECHNICIAN',
      password: 'Password123!',
      locationIds: [fx.locA],
      pin: '4321',
    });
    expect(ok.status).toBe(201);
    expect(ok.body.locationIds).toEqual([fx.locA]);
    expect(ok.body.hasPin).toBe(true);
    const mgr = await c.post('/users', {
      email: 'new.mgr@test.local',
      name: 'New Manager',
      role: 'MANAGER',
      password: 'Password123!',
      locationIds: [fx.locA],
    });
    expect(mgr.status).toBe(403);
  });

  it('technicians cannot list users or read the audit log', async () => {
    const c = await loginAs(app, EMAILS.techA);
    expect((await c.get('/users')).status).toBe(403);
    expect((await c.get('/audit-logs')).status).toBe(403);
  });

  it('the audit log only shows a manager entries from their location', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const res = await c.get('/audit-logs');
    expect(res.status).toBe(200);
    expect(res.body.items.length).toBeGreaterThan(0);
    for (const item of res.body.items) expect(item.locationId).toBe(fx.locA);
  });

  it('the owner sees every location and can switch between them', async () => {
    const c = await loginAs(app, EMAILS.owner);
    const me = await c.get('/auth/me');
    expect(me.body.canSeeAllLocations).toBe(true);
    expect(me.body.activeLocationId).toBeNull();
    expect(me.body.locations).toHaveLength(2);
    expect((await c.put('/auth/session/location', { locationId: fx.locB })).status).toBe(200);
    const audit = await c.get('/audit-logs?entityType=Job');
    expect(audit.body.items.map((i: { locationId: string }) => i.locationId)).toEqual([fx.locB]);
    expect((await c.get('/users')).body).toHaveLength(6);
  });
});
