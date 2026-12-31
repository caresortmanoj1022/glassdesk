import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { PrismaService } from '../src/prisma/prisma.service';
import { EMAILS, seedFixtures, type Fixtures } from './fixtures';
import { createApp, loginAs } from './helpers';

let app: INestApplication;
let prisma: PrismaService;
let fx: Fixtures;

const VIN = '1FTFW1E50PFA12345';

beforeAll(async () => {
  ({ app, prisma } = await createApp());
});
beforeEach(async () => {
  fx = await seedFixtures(prisma.system);
});
afterAll(async () => {
  await app.close();
});

describe('customers', () => {
  it('creates a retail customer, builds the display name and audits it', async () => {
    const c = await loginAs(app, EMAILS.techA);
    const res = await c.post('/customers', {
      type: 'RETAIL',
      firstName: ' Dana ',
      lastName: 'Whitford',
      phone: '(780) 555-0101',
      email: 'Dana@Example.com',
      postalCode: 't9e7n5',
    });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      displayName: 'Dana Whitford',
      email: 'dana@example.com',
      postalCode: 'T9E 7N5',
      vehicles: [],
      vehicleCount: 0,
    });
    const log = await prisma.system.auditLog.findFirst({ where: { entityType: 'Customer', entityId: res.body.id } });
    expect(log).toMatchObject({ action: 'create', userId: fx.techA, locationId: fx.locA });
  });

  it('requires a company name for business customers and a person name for retail', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    expect((await c.post('/customers', { type: 'BUSINESS', firstName: 'Sam' })).status).toBe(400);
    expect((await c.post('/customers', { type: 'RETAIL', companyName: 'Acme' })).status).toBe(400);
    expect((await c.patch(`/customers/${fx.customer}`, { companyName: '' })).status).toBe(400);
  });

  it('updates, renames and records before/after', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const res = await c.patch(`/customers/${fx.customer}`, { companyName: 'Fleet Company Ltd.', poRequired: true, paymentTermsDays: 30 });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ displayName: 'Fleet Company Ltd.', poRequired: true, paymentTermsDays: 30 });
    const log = await prisma.system.auditLog.findFirst({ where: { entityType: 'Customer', action: 'update' } });
    expect((log!.before as { displayName: string }).displayName).toBe('Fleet Co');
    expect((log!.after as { displayName: string }).displayName).toBe('Fleet Company Ltd.');
  });

  it('rejects an unknown price level', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const res = await c.patch(`/customers/${fx.customer}`, { priceTierId: fx.locA });
    expect(res.status).toBe(400);
  });

  it('searches by name, phone digits, VIN and plate, and filters by type', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const dana = (await c.post('/customers', { type: 'RETAIL', firstName: 'Dana', lastName: 'Whitford', phone: '(780) 555-0101' })).body;
    await c.post(`/customers/${dana.id}/vehicles`, { year: 2023, make: 'Ford', model: 'F-150', vin: VIN, licensePlate: 'cbx-4411' });
    const ids = async (qs: string) => (await c.get(`/customers?${qs}`)).body.items.map((x: { id: string }) => x.id);

    expect(await ids('q=whit')).toEqual([dana.id]);
    expect(await ids('q=7805550101')).toEqual([dana.id]);
    expect(await ids('q=780 555')).toEqual([dana.id]);
    expect(await ids('q=pfa12345')).toEqual([dana.id]);
    expect(await ids('q=CBX-44')).toEqual([dana.id]);
    expect(await ids('q=fleet')).toEqual([fx.customer]);
    expect(await ids('type=BUSINESS')).toEqual([fx.customer]);
    expect(await ids('q=nobody')).toEqual([]);
    expect((await c.get('/customers')).body.items[0]).toMatchObject({ id: dana.id, vehicleCount: 1 });
  });

  it('pages through long lists', async () => {
    await prisma.system.customer.createMany({
      data: Array.from({ length: 60 }, (_, i) => ({ type: 'RETAIL' as const, displayName: `Zed ${String(i).padStart(2, '0')}` })),
    });
    const c = await loginAs(app, EMAILS.managerA);
    const first = (await c.get('/customers')).body;
    expect(first.items).toHaveLength(50);
    expect(first.nextCursor).toBe('50');
    const second = (await c.get('/customers?cursor=50')).body;
    expect(second.items).toHaveLength(11);
    expect(second.nextCursor).toBeNull();
  });

  it('soft-deletes and restores', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    expect((await c.delete(`/customers/${fx.customer}`)).status).toBe(204);
    expect((await c.get('/customers')).body.items).toHaveLength(0);
    expect((await c.get('/customers?includeDeleted=true')).body.items[0].deletedAt).not.toBeNull();
    expect((await c.patch(`/customers/${fx.customer}`, { notes: 'x' })).status).toBe(404);
    expect((await c.post(`/customers/${fx.customer}/restore`)).status).toBe(200);
    expect((await c.get('/customers')).body.items).toHaveLength(1);
    const actions = await prisma.system.auditLog.findMany({ where: { entityType: 'Customer' }, orderBy: { occurredAt: 'asc' } });
    expect(actions.map((a) => a.action)).toEqual(['delete', 'restore']);
  });

  it('shared devices cannot read customers and need a signed-in user', async () => {
    const device = await loginAs(app, EMAILS.deviceA);
    expect((await device.get('/customers')).status).toBe(403);
    expect((await device.post('/customers', { type: 'RETAIL', firstName: 'X' })).status).toBe(403);
  });
});

describe('vehicles', () => {
  it('adds, edits, deletes and restores a vehicle, normalising the VIN', async () => {
    const c = await loginAs(app, EMAILS.techA);
    const add = await c.post(`/customers/${fx.customer}/vehicles`, { year: 2023, make: 'Ford', model: 'F-150', vin: '1ftfw1e5-0pfa 12345' });
    expect(add.status).toBe(201);
    expect(add.body.vin).toBe(VIN);
    const id = add.body.id as string;

    const edit = await c.put(`/customers/${fx.customer}/vehicles/${id}`, { year: 2024, make: 'Ford', model: 'F-150', vin: VIN, colour: 'Blue' });
    expect(edit.body).toMatchObject({ year: 2024, colour: 'Blue' });

    expect((await c.delete(`/customers/${fx.customer}/vehicles/${id}`)).status).toBe(204);
    expect((await c.get(`/customers/${fx.customer}`)).body.vehicles).toHaveLength(0);
    expect((await c.post(`/customers/${fx.customer}/vehicles/${id}/restore`)).status).toBe(200);
    expect((await c.get(`/customers/${fx.customer}`)).body.vehicles).toHaveLength(1);

    const logs = await prisma.system.auditLog.findMany({ where: { entityType: 'Vehicle', entityId: id }, orderBy: { occurredAt: 'asc' } });
    expect(logs.map((l) => l.action)).toEqual(['create', 'update', 'delete', 'restore']);
  });

  it('rejects bad VINs, empty vehicles and a VIN that is already on file', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const url = `/customers/${fx.customer}/vehicles`;
    expect((await c.post(url, { make: 'Ford', vin: 'TOOSHORT' })).status).toBe(400);
    expect((await c.post(url, { make: 'Ford', vin: '1FTFW1E50PFO12345' })).status).toBe(400); // contains O
    expect((await c.post(url, { colour: 'Red' })).status).toBe(400);
    expect((await c.post(url, { make: 'Ford', vin: VIN })).status).toBe(201);
    const dup = await c.post(url, { make: 'Ford', vin: VIN });
    expect(dup.status).toBe(409);
    expect(dup.body.message).toContain('Fleet Co');
  });

  it('does not reach a vehicle through another customer', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const other = (await c.post('/customers', { type: 'RETAIL', firstName: 'Other' })).body;
    const v = (await c.post(`/customers/${fx.customer}/vehicles`, { make: 'Ford' })).body;
    expect((await c.put(`/customers/${other.id}/vehicles/${v.id}`, { make: 'GMC' })).status).toBe(404);
    expect((await c.delete(`/customers/${other.id}/vehicles/${v.id}`)).status).toBe(404);
  });
});

describe('customer history is location-scoped', () => {
  it('a manager sees only their location; the owner sees both', async () => {
    const a = (await (await loginAs(app, EMAILS.managerA)).get(`/customers/${fx.customer}/history`)).body;
    expect(a.jobs.map((j: { id: string }) => j.id)).toEqual([fx.jobA]);
    expect(a.invoices.map((i: { id: string }) => i.id)).toEqual([fx.invoiceA]);
    expect(a).toMatchObject({ jobCount: 1, invoicedCents: 10500, paidCents: 0, balanceCents: 10500 });
    expect(a.jobs[0]).toMatchObject({ title: 'Windshield', locationName: 'Alpha', totalCents: 10500 });

    const owner = await loginAs(app, EMAILS.owner);
    const all = (await owner.get(`/customers/${fx.customer}/history`)).body;
    expect(all.jobs).toHaveLength(2);
    expect(all).toMatchObject({ jobCount: 2, invoicedCents: 21000, balanceCents: 21000 });

    await owner.put('/auth/session/location', { locationId: fx.locB });
    const b = (await owner.get(`/customers/${fx.customer}/history`)).body;
    expect(b.jobs.map((j: { id: string }) => j.id)).toEqual([fx.jobB]);
  });

  it('shows a technician the jobs but not the invoices or balance', async () => {
    const t = (await (await loginAs(app, EMAILS.techA)).get(`/customers/${fx.customer}/history`)).body;
    expect(t.jobs.map((j: { id: string }) => j.id)).toEqual([fx.jobA]);
    expect(t).toMatchObject({ invoices: [], invoicedCents: 0, paidCents: 0, balanceCents: 0 });
  });

  it('leaves void invoices out of the balance', async () => {
    await prisma.system.invoice.update({ where: { id: fx.invoiceA }, data: { status: 'VOID', voidedAt: new Date() } });
    await prisma.system.invoice.update({ where: { id: fx.invoiceB }, data: { status: 'PAID', amountPaidCents: 10500 } });
    const all = (await (await loginAs(app, EMAILS.owner)).get(`/customers/${fx.customer}/history`)).body;
    expect(all).toMatchObject({ invoicedCents: 10500, paidCents: 10500, balanceCents: 0 });
    expect(all.invoices).toHaveLength(2);
  });
});
