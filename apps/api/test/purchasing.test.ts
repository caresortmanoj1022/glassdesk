import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { PrismaService } from '../src/prisma/prisma.service';
import { EMAILS, seedFixtures, type Fixtures } from './fixtures';
import { createApp, loginAs, type Client } from './helpers';

let app: INestApplication;
let prisma: PrismaService;
let fx: Fixtures;
let windshield: string;
let urethane: string;
let supplier: string;

beforeAll(async () => {
  ({ app, prisma } = await createApp());
});
beforeEach(async () => {
  fx = await seedFixtures(prisma.system);
  const db = prisma.system;
  windshield = (await db.catalogItem.create({ data: { kind: 'PART', code: 'WS-100', name: 'Windshield', defaultPriceCents: 40000, trackInventory: true } })).id;
  urethane = (await db.catalogItem.create({ data: { kind: 'PART', code: 'URE-1', name: 'Urethane', defaultPriceCents: 3500, trackInventory: true } })).id;
  supplier = (await db.supplier.create({ data: { name: 'Prairie Glass Supply' } })).id;
});
afterAll(async () => {
  await app.close();
});

/** A placed order at location A: 2 windshields at $250 and 10 urethane at $12.50. */
async function placedOrder(c: Client, extra: Record<string, unknown> = {}) {
  const draft = await c.post('/purchase-orders', {
    supplierId: supplier,
    supplierReference: 'SO-881',
    expectedDate: '2026-12-28',
    lines: [
      { itemId: windshield, quantity: 2, unitCostCents: 25000, supplierCode: 'FW04512' },
      { itemId: urethane, quantity: '10', unitCostCents: 1250 },
    ],
    ...extra,
  });
  expect(draft.status).toBe(201);
  const placed = await c.post(`/purchase-orders/${draft.body.id}/place`);
  expect(placed.status).toBe(200);
  return placed.body;
}

const stockAt = async (c: Client, itemId: string) => (await c.get(`/stock/items/${itemId}`)).body;

describe('suppliers', () => {
  it('adds, edits, deletes and restores a supplier, with an audit trail', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    const created = await a.post('/suppliers', { name: 'Canada Windshield Parts', phone: '780-555-0199', email: 'Orders@CWP.example', accountNumber: 'PAG-1' });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ name: 'Canada Windshield Parts', email: 'orders@cwp.example', openOrders: 0, parts: [] });
    const id = created.body.id;

    expect((await a.patch(`/suppliers/${id}`, { contactName: 'Dana', email: '' })).body).toMatchObject({ contactName: 'Dana', email: null });
    expect((await a.delete(`/suppliers/${id}`)).status).toBe(204);
    expect((await a.get('/suppliers')).body.map((s: { name: string }) => s.name)).toEqual(['Prairie Glass Supply']);
    expect((await a.get('/suppliers?includeDeleted=true')).body).toHaveLength(2);
    expect((await a.post(`/suppliers/${id}/restore`)).body.deletedAt).toBeNull();

    const actions = (await prisma.system.auditLog.findMany({ where: { entityType: 'Supplier', entityId: id }, orderBy: { occurredAt: 'asc' } })).map((l) => l.action);
    expect(actions).toEqual(['create', 'update', 'delete', 'restore']);
  });

  it('will not delete a supplier with an unfinished order', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    await placedOrder(a);
    const res = await a.delete(`/suppliers/${supplier}`);
    expect(res.status).toBe(400);
    expect((await a.get(`/suppliers/${supplier}`)).body.openOrders).toBe(1);
  });

  it('technicians and the shared iPad cannot see suppliers or orders', async () => {
    for (const email of [EMAILS.techA, EMAILS.deviceA]) {
      const c = await loginAs(app, email);
      expect((await c.get('/suppliers')).status).toBe(403);
      expect((await c.get('/purchase-orders')).status).toBe(403);
      expect((await c.post('/suppliers', { name: 'X' })).status).toBe(403);
    }
  });
});

describe('purchase orders', () => {
  it('writes a draft, numbers it, totals it and remembers the supplier part number', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    const res = await a.post('/purchase-orders', {
      supplierId: supplier,
      lines: [{ itemId: windshield, quantity: '1.5', unitCostCents: 25001, supplierCode: 'FW04512' }],
    });
    expect(res.status).toBe(201);
    // 1.5 × $250.01 = $375.015 → $375.02
    expect(res.body).toMatchObject({ number: 1, status: 'DRAFT', locationCode: expect.any(String), totalCents: 37502, lineCount: 1, linesOutstanding: 1 });
    expect(res.body.lines[0]).toMatchObject({ code: 'WS-100', supplierCode: 'FW04512', quantity: 1.5, received: 0 });
    expect((await a.get(`/suppliers/${supplier}`)).body.parts).toEqual([{ itemId: windshield, code: 'WS-100', name: 'Windshield', supplierCode: 'FW04512' }]);

    // A draft can be rewritten; the second order gets the next number.
    const put = await a.put(`/purchase-orders/${res.body.id}`, { supplierId: supplier, note: 'Call first', lines: [{ itemId: urethane, quantity: 4, unitCostCents: 1000 }] });
    expect(put.body).toMatchObject({ number: 1, note: 'Call first', totalCents: 4000, lines: [expect.objectContaining({ code: 'URE-1' })] });
    expect((await a.post('/purchase-orders', { supplierId: supplier, lines: [] })).body.number).toBe(2);
  });

  it('places an order, then only its reference, date and note can change', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    const empty = await a.post('/purchase-orders', { supplierId: supplier, lines: [] });
    expect((await a.post(`/purchase-orders/${empty.body.id}/place`)).status).toBe(400);

    const po = await placedOrder(a);
    expect(po).toMatchObject({ status: 'ORDERED', orderedAt: expect.any(String), orderedBy: 'Manager A' });
    expect((await a.put(`/purchase-orders/${po.id}`, { supplierId: supplier, lines: [] })).status).toBe(400);
    expect((await a.post(`/purchase-orders/${po.id}/place`)).status).toBe(400);
    const patched = await a.patch(`/purchase-orders/${po.id}`, { supplierReference: 'SO-900', expectedDate: '2026-12-30' });
    expect(patched.body).toMatchObject({ supplierReference: 'SO-900', expectedDate: '2026-12-30', status: 'ORDERED' });
  });

  it('receives an order in two deliveries into stock at the cost paid', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    const po = await placedOrder(a);
    const [ws, ure] = po.lines;

    // First delivery: one windshield, at a higher invoice cost, and all the urethane.
    let res = await a.post(`/purchase-orders/${po.id}/receive`, {
      lines: [
        { lineId: ws.id, quantity: 1, unitCostCents: 26000 },
        { lineId: ure.id, quantity: 10 },
      ],
      note: 'Packing slip 4471',
    });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'PARTLY_RECEIVED', linesOutstanding: 1 });
    expect(res.body.lines.map((l: { received: number }) => l.received)).toEqual([1, 10]);
    expect(await stockAt(a, windshield)).toMatchObject({ onHand: 1, valueCents: 26000 });
    expect(await stockAt(a, urethane)).toMatchObject({ onHand: 10, valueCents: 12500 });

    // Can't receive more than is still to come.
    res = await a.post(`/purchase-orders/${po.id}/receive`, { lines: [{ lineId: ws.id, quantity: 2 }] });
    expect(res.status).toBe(400);
    expect(res.body.message).toContain('Only 1 of WS-100');

    // Second delivery completes it; the average cost is $255.
    res = await a.post(`/purchase-orders/${po.id}/receive`, { lines: [{ lineId: ws.id, quantity: 1 }] });
    expect(res.body).toMatchObject({ status: 'RECEIVED', linesOutstanding: 0 });
    expect(await stockAt(a, windshield)).toMatchObject({ onHand: 2, valueCents: 51000, avgCostCents: 25500 });
    expect((await a.post(`/purchase-orders/${po.id}/receive`, { lines: [{ lineId: ure.id, quantity: 1 }] })).status).toBe(400);

    // Two deliveries, each with its lines; the stock history names the order.
    expect(res.body.deliveries).toEqual([
      expect.objectContaining({ by: 'Manager A', note: 'Packing slip 4471', lines: [expect.objectContaining({ code: 'WS-100', quantity: 1, valueCents: 26000 }), expect.objectContaining({ code: 'URE-1', quantity: 10 })] }),
      expect.objectContaining({ note: null, lines: [expect.objectContaining({ code: 'WS-100', quantity: 1, valueCents: 25000 })] }),
    ]);
    const history = (await stockAt(a, windshield)).movements;
    expect(history[0]).toMatchObject({ type: 'PURCHASE', label: `Delivered on PO #${po.number}`, purchaseOrder: { id: po.id, number: po.number } });
    const audit = await prisma.system.auditLog.findMany({ where: { entityType: 'PurchaseOrder', entityId: po.id }, orderBy: { occurredAt: 'asc' } });
    expect(audit.map((l) => l.action)).toEqual(['create', 'place', 'receive', 'receive']);
  });

  it('cancels an order before anything arrives, and closes a part-delivered one', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    const first = await placedOrder(a);
    expect((await a.post(`/purchase-orders/${first.id}/cancel`, { reason: 'No' })).status).toBe(400);
    const cancelled = await a.post(`/purchase-orders/${first.id}/cancel`, { reason: 'Found it cheaper' });
    expect(cancelled.body).toMatchObject({ status: 'CANCELLED', closeReason: 'Found it cheaper', closedBy: 'Manager A' });
    expect((await a.post(`/purchase-orders/${first.id}/receive`, { lines: [{ lineId: first.lines[0].id, quantity: 1 }] })).status).toBe(400);
    expect((await a.patch(`/purchase-orders/${first.id}`, { note: 'x' })).status).toBe(400);

    const second = await placedOrder(a);
    expect((await a.post(`/purchase-orders/${second.id}/close`, { reason: 'Not coming' })).status).toBe(400);
    await a.post(`/purchase-orders/${second.id}/receive`, { lines: [{ lineId: second.lines[0].id, quantity: 1 }] });
    expect((await a.post(`/purchase-orders/${second.id}/cancel`, { reason: 'Changed our mind' })).status).toBe(400);
    const closed = await a.post(`/purchase-orders/${second.id}/close`, { reason: 'Back-ordered until March' });
    expect(closed.body).toMatchObject({ status: 'RECEIVED', closeReason: 'Back-ordered until March', linesOutstanding: 2 });

    const open = await a.get('/purchase-orders?status=open');
    expect(open.body).toEqual([]);
    expect((await a.get('/purchase-orders?status=cancelled')).body.map((o: { id: string }) => o.id)).toEqual([first.id]);
  });

  it('only orders parts tracked in stock, from a current supplier', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    const service = await prisma.system.catalogItem.create({ data: { kind: 'SERVICE', code: 'LAB', name: 'Labour', defaultPriceCents: 1000 } });
    expect((await a.post('/purchase-orders', { supplierId: supplier, lines: [{ itemId: service.id, quantity: 1, unitCostCents: 1 }] })).status).toBe(400);
    await prisma.system.supplier.update({ where: { id: supplier }, data: { deletedAt: new Date() } });
    expect((await a.post('/purchase-orders', { supplierId: supplier, lines: [] })).status).toBe(400);
  });
});

describe('ordering for a job', () => {
  it('links a line to a job at the same location and shows it on the job page, without costs', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    expect(
      (await a.post('/purchase-orders', { supplierId: supplier, lines: [{ itemId: windshield, quantity: 1, unitCostCents: 25000, jobId: fx.jobB }] })).status,
    ).toBe(400);

    const draft = await a.post('/purchase-orders', { supplierId: supplier, expectedDate: '2026-12-29', lines: [{ itemId: windshield, quantity: 1, unitCostCents: 25000, jobId: fx.jobA }] });
    expect(draft.body.lines[0].job).toMatchObject({ id: fx.jobA, number: 1 });
    // Drafts don't show on the job yet.
    expect((await a.get(`/jobs/${fx.jobA}`)).body.partsOnOrder).toEqual([]);

    await a.post(`/purchase-orders/${draft.body.id}/place`);
    const tech = await loginAs(app, EMAILS.techA);
    const job = (await tech.get(`/jobs/${fx.jobA}`)).body;
    expect(job.partsOnOrder).toEqual([
      {
        orderId: draft.body.id,
        orderNumber: draft.body.number,
        status: 'ORDERED',
        supplierName: 'Prairie Glass Supply',
        expectedDate: '2026-12-29',
        code: 'WS-100',
        name: 'Windshield',
        quantity: 1,
        received: 0,
      },
    ]);
    expect(JSON.stringify(job.partsOnOrder)).not.toContain('25000');

    await a.post(`/purchase-orders/${draft.body.id}/receive`, { lines: [{ lineId: draft.body.lines[0].id, quantity: 1 }] });
    expect((await tech.get(`/jobs/${fx.jobA}`)).body.partsOnOrder[0]).toMatchObject({ status: 'RECEIVED', received: 1 });
  });
});

describe('locations', () => {
  it("keeps each location's orders to itself and needs a location when viewing all", async () => {
    const a = await loginAs(app, EMAILS.managerA);
    const po = await placedOrder(a);
    const b = await loginAs(app, EMAILS.managerB);
    expect((await b.get('/purchase-orders')).body).toEqual([]);
    expect((await b.get(`/purchase-orders/${po.id}`)).status).toBe(404);
    expect((await b.post(`/purchase-orders/${po.id}/receive`, { lines: [{ lineId: po.lines[0].id, quantity: 1 }] })).status).toBe(404);
    expect((await b.post('/purchase-orders', { supplierId: supplier, locationId: fx.locA, lines: [] })).status).toBe(400);

    const owner = await loginAs(app, EMAILS.owner);
    await owner.put('/auth/session/location', { locationId: null });
    expect((await owner.post('/purchase-orders', { supplierId: supplier, lines: [] })).status).toBe(400);
    const atB = await owner.post('/purchase-orders', { supplierId: supplier, locationId: fx.locB, lines: [] });
    expect(atB.status).toBe(201);
    expect((await owner.get('/purchase-orders')).body).toHaveLength(2);
    expect((await b.get('/purchase-orders')).body.map((o: { id: string }) => o.id)).toEqual([atB.body.id]);
  });
});
