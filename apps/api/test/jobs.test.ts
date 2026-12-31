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
let windshield: string;
let chip: string;
let vehicle: string;

beforeAll(async () => {
  ({ app, prisma } = await createApp());
});
beforeEach(async () => {
  fx = await seedFixtures(prisma.system);
  const db = prisma.system;
  retail = (await db.priceTier.create({ data: { code: 'RETAIL', name: 'Retail', isDefault: true } })).id;
  dealer = (await db.priceTier.create({ data: { code: 'DEALER', name: 'Dealer' } })).id;
  windshield = (
    await db.catalogItem.create({
      data: { kind: 'SERVICE', code: 'WS-STD', name: 'Windshield replacement', defaultPriceCents: 38900, prices: { create: [{ priceTierId: dealer, priceCents: 34900 }] } },
    })
  ).id;
  chip = (await db.catalogItem.create({ data: { kind: 'SERVICE', code: 'CHIP-ADD', name: 'Extra chip', defaultPriceCents: 2000 } })).id;
  vehicle = (await db.vehicle.create({ data: { customerId: fx.customer, year: 2022, make: 'Ford', model: 'F-150' } })).id;
});
afterAll(async () => {
  await app.close();
});

describe('creating jobs', () => {
  it('numbers the job, prices lines from the price list, taxes per line and audits it', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const res = await c.post('/jobs', {
      customerId: fx.customer,
      vehicleId: vehicle,
      lines: [
        { catalogItemId: windshield, quantity: 1 },
        { catalogItemId: chip, quantity: '2.5' },
        { kind: 'SERVICE', description: 'Mobile call-out', quantity: 1, unitPriceCents: 4999, taxable: false },
      ],
    });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ number: 3, status: 'QUOTE', locationId: fx.locA, vehicle: '2022 Ford F-150', priceTierId: retail });
    const [ws, ch, extra] = res.body.lines;
    expect(ws).toMatchObject({ code: 'WS-STD', unitPriceCents: 38900, taxRateBps: 500, taxCode: 'GST', lineTaxCents: 1945, lineTotalCents: 40845 });
    expect(ch).toMatchObject({ quantity: '2.5', lineSubtotalCents: 5000, lineTaxCents: 250 });
    expect(extra).toMatchObject({ code: null, taxable: false, taxRateBps: 0, lineTaxCents: 0, lineTotalCents: 4999 });
    expect(res.body).toMatchObject({ subtotalCents: 48899, taxCents: 2195, totalCents: 51094 });
    expect(res.body.statusChanges).toHaveLength(1);
    const log = await prisma.system.auditLog.findFirst({ where: { entityType: 'Job', entityId: res.body.id, action: 'create' } });
    expect(log).toMatchObject({ userId: fx.managerA, locationId: fx.locA });
  });

  it("uses the customer's price level and skips tax for a tax-exempt customer", async () => {
    await prisma.system.customer.update({ where: { id: fx.customer }, data: { priceTierId: dealer, taxExempt: true } });
    const c = await loginAs(app, EMAILS.techA);
    const res = await c.post('/jobs', { customerId: fx.customer, lines: [{ catalogItemId: windshield, quantity: 1 }] });
    expect(res.status).toBe(201);
    expect(res.body.lines[0]).toMatchObject({ unitPriceCents: 34900, taxable: false, lineTaxCents: 0 });
    expect(res.body).toMatchObject({ priceTierName: 'Dealer', totalCents: 34900 });
  });

  it('gives gap-free numbers to jobs created at the same time', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const results = await Promise.all(Array.from({ length: 8 }, () => c.post('/jobs', { customerId: fx.customer })));
    expect(results.map((r) => r.status)).toEqual(Array(8).fill(201));
    const numbers = results.map((r) => r.body.number as number).sort((a, b) => a - b);
    expect(numbers).toEqual([3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('a failed create gives its number back', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const bad = await c.post('/jobs', { customerId: fx.customer, lines: [{ catalogItemId: fx.customer, quantity: 1 }] });
    expect(bad.status).toBe(400);
    expect((await c.post('/jobs', { customerId: fx.customer })).body.number).toBe(3);
  });

  it('refuses a line or a job too large to add up, with a message instead of a crash', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const line = (quantity: number) => ({ kind: 'SERVICE', description: 'Fleet work', quantity, unitPriceCents: 100_000_000 });
    const huge = await c.post('/jobs', { customerId: fx.customer, lines: [line(1_000_000)] });
    expect(huge.status).toBe(400);
    expect(huge.body.message).toMatch(/Line 1: the amount is more than/);
    const many = await c.post('/jobs', { customerId: fx.customer, lines: Array.from({ length: 11 }, () => line(1)) });
    expect(many.status).toBe(400);
    expect(many.body.message).toMatch(/job total is more than/);
  });

  it('owner viewing all locations must choose one; nobody can create at a location they do not work at', async () => {
    const owner = await loginAs(app, EMAILS.owner);
    expect((await owner.post('/jobs', { customerId: fx.customer })).status).toBe(400);
    expect((await owner.post('/jobs', { customerId: fx.customer, locationId: fx.locB })).body.locationId).toBe(fx.locB);
    const m = await loginAs(app, EMAILS.managerA);
    expect((await m.post('/jobs', { customerId: fx.customer, locationId: fx.locB })).status).toBe(403);
  });

  it("rejects another customer's vehicle and staff from another location", async () => {
    const other = await prisma.system.customer.create({ data: { type: 'RETAIL', displayName: 'Other' } });
    const c = await loginAs(app, EMAILS.managerA);
    expect((await c.post('/jobs', { customerId: other.id, vehicleId: vehicle })).status).toBe(400);
    expect((await c.post('/jobs', { customerId: fx.customer, assignedUserId: fx.techB })).status).toBe(400);
    expect((await c.post('/jobs', { customerId: fx.customer, assignedUserId: fx.techA })).status).toBe(201);
  });
});

describe('location scoping', () => {
  it('lists and opens only jobs at the active location', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    const list = await a.get('/jobs');
    expect(list.body.items.map((j: { id: string }) => j.id)).toEqual([fx.jobA]);
    expect((await a.get(`/jobs/${fx.jobB}`)).status).toBe(404);
    expect((await a.patch(`/jobs/${fx.jobB}`, { poNumber: 'X' })).status).toBe(404);
    expect((await a.post(`/jobs/${fx.jobB}/status`, { to: 'CANCELLED', reason: 'x' })).status).toBe(404);
    expect((await a.post(`/jobs/${fx.jobB}/notes`, { body: 'x' })).status).toBe(404);
    const owner = await loginAs(app, EMAILS.owner);
    expect((await owner.get('/jobs')).body.items).toHaveLength(2);
  });

  it('the shared device can read jobs but not change them', async () => {
    const d = await loginAs(app, EMAILS.deviceA);
    expect((await d.get('/jobs')).status).toBe(200);
    expect((await d.post('/jobs', { customerId: fx.customer })).status).toBe(403);
  });
});

describe('editing and status', () => {
  it('edits lines and recalculates totals; completed jobs are locked', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const job = (await c.post('/jobs', { customerId: fx.customer, lines: [{ catalogItemId: windshield, quantity: 1 }] })).body;
    const upd = await c.patch(`/jobs/${job.id}`, {
      poNumber: 'PO-77',
      lines: [{ catalogItemId: windshield, quantity: 1, unitPriceCents: 30000 }],
    });
    expect(upd.status).toBe(200);
    expect(upd.body).toMatchObject({ poNumber: 'PO-77', subtotalCents: 30000, taxCents: 1500, totalCents: 31500 });
    const log = await prisma.system.auditLog.findFirst({ where: { entityId: job.id, action: 'update' } });
    expect((log!.before as { totalCents: number }).totalCents).toBe(40845);

    await c.post(`/jobs/${job.id}/status`, { to: 'IN_PROGRESS' });
    await c.post(`/jobs/${job.id}/status`, { to: 'COMPLETED' });
    expect((await c.patch(`/jobs/${job.id}`, { poNumber: 'PO-78' })).status).toBe(409);
  });

  it('follows the pipeline, records history and stamps times', async () => {
    const c = await loginAs(app, EMAILS.techA);
    const job = (await c.post('/jobs', { customerId: fx.customer })).body;
    const noTime = await c.post(`/jobs/${job.id}/status`, { to: 'SCHEDULED' });
    expect(noTime.status).toBe(400);
    await c.patch(`/jobs/${job.id}`, { scheduledStart: '2026-12-10T16:00:00Z', scheduledEnd: '2026-12-10T18:00:00Z' });
    expect((await c.post(`/jobs/${job.id}/status`, { to: 'SCHEDULED' })).body.status).toBe('SCHEDULED');
    expect((await c.post(`/jobs/${job.id}/status`, { to: 'COMPLETED' })).status).toBe(409);
    const started = (await c.post(`/jobs/${job.id}/status`, { to: 'IN_PROGRESS' })).body;
    expect(started.startedAt).not.toBeNull();
    const done = (await c.post(`/jobs/${job.id}/status`, { to: 'COMPLETED' })).body;
    expect(done).toMatchObject({ status: 'COMPLETED', allowedTransitions: ['IN_PROGRESS'], canEdit: false });
    expect(done.statusChanges.map((s: { toStatus: string }) => s.toStatus)).toEqual(['QUOTE', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED']);
    expect((await c.post(`/jobs/${job.id}/status`, { to: 'INVOICED' })).status).toBe(409);
  });

  it('cancelling needs a reason, and only quotes and cancelled jobs can be deleted', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const job = (await c.post('/jobs', { customerId: fx.customer })).body;
    await c.post(`/jobs/${job.id}/status`, { to: 'IN_PROGRESS' });
    expect((await c.delete(`/jobs/${job.id}`)).status).toBe(409);
    expect((await c.post(`/jobs/${job.id}/status`, { to: 'CANCELLED' })).status).toBe(400);
    const cancelled = (await c.post(`/jobs/${job.id}/status`, { to: 'CANCELLED', reason: 'Customer sold the truck' })).body;
    expect(cancelled).toMatchObject({ status: 'CANCELLED', cancelReason: 'Customer sold the truck', canDelete: true });
    expect((await c.delete(`/jobs/${job.id}`)).status).toBe(204);
    expect((await c.get('/jobs')).body.items.map((j: { id: string }) => j.id)).not.toContain(job.id);
    expect((await c.post(`/jobs/${job.id}/restore`)).status).toBe(200);
    expect((await c.delete(`/jobs/${fx.jobA}`)).status).toBe(409);
  });

  it('flags a missing PO number for customers who require one', async () => {
    await prisma.system.customer.update({ where: { id: fx.customer }, data: { poRequired: true } });
    const c = await loginAs(app, EMAILS.managerA);
    const job = (await c.post('/jobs', { customerId: fx.customer })).body;
    expect(job.poMissing).toBe(true);
    expect((await c.patch(`/jobs/${job.id}`, { poNumber: 'PO-1' })).body.poMissing).toBe(false);
  });

  it('adds and removes notes', async () => {
    const c = await loginAs(app, EMAILS.techA);
    const note = await c.post(`/jobs/${fx.jobA}/notes`, { body: 'Customer will drop off at 8' });
    expect(note.status).toBe(201);
    expect(note.body.author).toMatchObject({ id: fx.techA });
    expect((await c.get(`/jobs/${fx.jobA}`)).body.notes[0].body).toBe('Customer will drop off at 8');
    expect((await c.delete(`/jobs/${fx.jobA}/notes/${note.body.id}`)).status).toBe(204);
  });

  it('searches by number, customer and plate', async () => {
    await prisma.system.vehicle.update({ where: { id: vehicle }, data: { licensePlate: 'ABC-123' } });
    const c = await loginAs(app, EMAILS.managerA);
    await c.post('/jobs', { customerId: fx.customer, vehicleId: vehicle });
    expect((await c.get('/jobs?q=%233')).body.items).toHaveLength(1);
    expect((await c.get('/jobs?q=abc-1')).body.items).toHaveLength(1);
    expect((await c.get('/jobs?q=fleet')).body.items).toHaveLength(2);
    expect((await c.get('/jobs?status=QUOTE')).body.items).toHaveLength(1);
  });
});

describe('photos', () => {
  // Smallest valid PNG (1x1 pixel).
  const PNG = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64',
  );

  it('uploads, lists, serves and deletes a photo', async () => {
    const c = await loginAs(app, EMAILS.techA);
    const up = await c.agent.post(`/jobs/${fx.jobA}/photos`).set('x-glassdesk-client', 'test').field('caption', 'Crack before repair').attach('file', PNG, 'before.png');
    expect(up.status).toBe(201);
    expect(up.body).toMatchObject({ mimeType: 'image/png', caption: 'Crack before repair', fileName: 'before.png', uploadedBy: { id: fx.techA } });

    const job = (await c.get(`/jobs/${fx.jobA}`)).body;
    expect(job.photos).toHaveLength(1);
    const file = await c.get(up.body.url.replace('/api', '')).buffer(true);
    expect(file.status).toBe(200);
    expect(file.headers['content-type']).toBe('image/png');
    expect(file.headers['cache-control']).toBe('private, max-age=3600');
    expect(Buffer.compare(file.body as Buffer, PNG)).toBe(0);

    const log = await prisma.system.auditLog.findFirst({ where: { entityType: 'JobPhoto', action: 'create' } });
    expect(log).toMatchObject({ userId: fx.techA, locationId: fx.locA });

    expect((await c.delete(`/jobs/${fx.jobA}/photos/${up.body.id}`)).status).toBe(204);
    expect((await c.get(`/jobs/${fx.jobA}`)).body.photos).toHaveLength(0);
    expect((await c.get(up.body.url.replace('/api', ''))).status).toBe(404);
  });

  it('refuses files that are not really images, whatever their name says', async () => {
    const c = await loginAs(app, EMAILS.techA);
    const fake = await c.agent
      .post(`/jobs/${fx.jobA}/photos`)
      .set('x-glassdesk-client', 'test')
      .attach('file', Buffer.from('<script>alert(1)</script>'), { filename: 'photo.jpg', contentType: 'image/jpeg' });
    expect(fake.status).toBe(400);
    const none = await c.agent.post(`/jobs/${fx.jobA}/photos`).set('x-glassdesk-client', 'test').field('caption', 'x');
    expect(none.status).toBe(400);
  });

  it("keeps photos inside the job's location", async () => {
    const owner = await loginAs(app, EMAILS.owner);
    const up = await owner.agent.post(`/jobs/${fx.jobB}/photos`).set('x-glassdesk-client', 'test').attach('file', PNG, 'b.png');
    expect(up.status).toBe(201);
    const a = await loginAs(app, EMAILS.managerA);
    expect((await a.get(`/jobs/${fx.jobB}/photos/${up.body.id}`)).status).toBe(404);
    expect((await a.agent.post(`/jobs/${fx.jobB}/photos`).set('x-glassdesk-client', 'test').attach('file', PNG, 'x.png')).status).toBe(404);
    expect((await a.delete(`/jobs/${fx.jobB}/photos/${up.body.id}`)).status).toBe(404);
  });

  it('the shared device can view photos but not upload them', async () => {
    const d = await loginAs(app, EMAILS.deviceA);
    expect((await d.agent.post(`/jobs/${fx.jobA}/photos`).set('x-glassdesk-client', 'test').attach('file', PNG, 'x.png')).status).toBe(403);
  });
});
