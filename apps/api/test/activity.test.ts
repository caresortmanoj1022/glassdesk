import type { INestApplication } from '@nestjs/common';
import { APP_CONFIG } from '@glassdesk/shared';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { PrismaService } from '../src/prisma/prisma.service';
import { EMAILS, PIN, seedFixtures, type Fixtures } from './fixtures';
import { createApp, loginAs, type Client } from './helpers';

let app: INestApplication;
let prisma: PrismaService;
let fx: Fixtures;

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
/** Today as YYYY-MM-DD in the business's time zone. */
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: APP_CONFIG.defaultTimezone }).format(new Date());

beforeAll(async () => {
  ({ app, prisma } = await createApp());
});
beforeEach(async () => {
  fx = await seedFixtures(prisma.system);
});
afterAll(async () => {
  await app.close();
});

interface Entry {
  action: string;
  entityType: string;
  label: string;
  link: string | null;
  userId: string | null;
  actingUserId: string | null;
  locationId: string | null;
}
const items = async (c: Client, query = '') => {
  const res = await c.get(`/audit-logs${query}`);
  expect(res.status).toBe(200);
  return res.body.items as Entry[];
};

/** A quote at the caller's location (quotes can be deleted; the fixture jobs are invoiced). */
async function newQuote(c: Client) {
  const res = await c.post('/jobs', { customerId: fx.customer, lines: [{ kind: 'SERVICE', description: 'Chip repair', quantity: 1, unitPriceCents: 5900, taxable: false }] });
  expect(res.status).toBe(201);
  return res.body as { id: string; number: number };
}

async function newCustomer(c: Client, lastName = 'Whitford') {
  const res = await c.post('/customers', { type: 'RETAIL', firstName: 'Dana', lastName });
  expect(res.status).toBe(201);
  return res.body.id as string;
}

describe('activity log', () => {
  it('filters by record, person, action and day, with labels and links', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    const owner = await loginAs(app, EMAILS.owner);
    const customer = await newCustomer(a);
    expect((await a.patch(`/customers/${customer}`, { phone: '780-555-0101' })).status).toBe(200);
    expect((await owner.delete(`/customers/${customer}`)).status).toBe(204);

    const history = await items(owner, `?entityType=Customer&entityId=${customer}`);
    expect(history.map((e) => e.action)).toEqual(['delete', 'update', 'create']);
    for (const e of history) expect(e).toMatchObject({ label: 'Customer Dana Whitford', link: `/customers/${customer}` });

    const byManager = await items(owner, `?userId=${fx.managerA}`);
    expect(byManager.length).toBeGreaterThan(0);
    for (const e of byManager) expect(e.userId === fx.managerA || e.actingUserId === fx.managerA).toBe(true);
    expect(byManager.some((e) => e.action === 'delete' && e.entityType === 'Customer')).toBe(false);

    expect((await items(owner, '?action=update')).map((e) => e.entityType)).toEqual(['Customer']);
    expect((await items(owner, `?action=login&userId=${fx.managerA}`))[0]).toMatchObject({ label: 'User Manager A', link: '/settings/users' });

    const day = today();
    expect((await items(owner, `?from=${day}&to=${day}&entityType=Customer`)).length).toBe(3);
    expect(await items(owner, '?to=2020-01-01')).toEqual([]);
    expect((await owner.get('/audit-logs?from=2026-12-10&to=2026-12-01')).status).toBe(400);
  });

  it('names jobs, notes and photos by job number and links to the job', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    const note = await a.post(`/jobs/${fx.jobA}/notes`, { body: 'Customer will drop off at 8' });
    expect(note.status).toBe(201);
    const photo = await a.agent.post(`/jobs/${fx.jobA}/photos`).set('x-glassdesk-client', 'test').attach('file', PNG, 'before.png');
    expect(photo.status).toBe(201);
    const quote = await newQuote(a);

    const entries = await items(a);
    expect(entries.find((e) => e.entityType === 'JobNote')).toMatchObject({ label: 'Note on job #1', link: `/jobs/${fx.jobA}` });
    expect(entries.find((e) => e.entityType === 'JobPhoto')).toMatchObject({ label: 'Photo on job #1', link: `/jobs/${fx.jobA}` });
    expect(entries.find((e) => e.entityType === 'Job' && e.action === 'create')).toMatchObject({ label: `Job #${quote.number}`, link: `/jobs/${quote.id}` });
  });

  it('finds what a technician did on the shop iPad under their name', async () => {
    const d = await loginAs(app, EMAILS.deviceA);
    expect((await d.post('/auth/device/unlock', { userId: fx.techA, pin: PIN })).status).toBe(200);
    expect((await d.post(`/jobs/${fx.jobA}/notes`, { body: 'Moulding cracked' })).status).toBe(201);

    const a = await loginAs(app, EMAILS.managerA);
    const byTech = await items(a, `?userId=${fx.techA}&entityType=JobNote`);
    expect(byTech).toHaveLength(1);
    expect(byTech[0]).toMatchObject({ userId: fx.deviceA, actingUserId: fx.techA });
  });

  it('lists the people a manager can see, and keeps other locations out', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    const b = await loginAs(app, EMAILS.managerB);
    await a.post(`/jobs/${fx.jobA}/notes`, { body: 'A' });
    await b.post(`/jobs/${fx.jobB}/notes`, { body: 'B' });

    const people = (await a.get('/audit-logs/people')).body as { id: string; name: string }[];
    expect(people.map((p) => p.name)).toContain('Manager A');
    expect(people.map((p) => p.name)).not.toContain('Manager B');
    expect(await items(a, `?userId=${fx.managerB}`)).toEqual([]);

    const owner = (await (await loginAs(app, EMAILS.owner)).get('/audit-logs/people')).body as { name: string }[];
    expect(owner.map((p) => p.name)).toEqual(expect.arrayContaining(['Manager A', 'Manager B']));
  });

  it('exports the filtered log as a spreadsheet', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    const customer = await newCustomer(a);
    await a.patch(`/customers/${customer}`, { phone: '780-555-0101' });
    await a.post(`/jobs/${fx.jobA}/notes`, { body: 'note' });

    const res = await a.get('/audit-logs/export.csv?entityType=Customer');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/csv/);
    expect(res.headers['content-disposition']).toBe('attachment; filename="activity-log-AAA.csv"');
    const lines = res.text.replace(/^\uFEFF/, '').trim().split('\r\n');
    expect(lines[0]).toBe('When,Who,On account,Location,Action,Record type,Record,Changes');
    expect(lines).toHaveLength(3);
    expect(lines[1]).toContain('Manager A,,Alpha,Changed,Customer');
    expect(lines[1]).toContain('Phone: — → 780-555-0101');
    expect(lines[2]).toContain('Manager A,,Alpha,Created,Customer,Customer Dana Whitford,');
    expect((await (await loginAs(app, EMAILS.techA)).get('/audit-logs/export.csv')).status).toBe(403);
  });
});

describe('deleted items', () => {
  interface Deleted {
    type: string;
    id: string;
    label: string;
    detail: string | null;
    deletedBy: string | null;
    restorePath: string;
  }
  const list = async (c: Client, query = '') => {
    const res = await c.get(`/deleted-records${query}`);
    expect(res.status).toBe(200);
    return res.body as Deleted[];
  };

  it('lists what each person may restore, scoped to their locations', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    const owner = await loginAs(app, EMAILS.owner);
    const customer = await newCustomer(a);
    expect((await a.delete(`/customers/${customer}`)).status).toBe(204);
    const quoteB = await newQuote(await loginAs(app, EMAILS.managerB));
    expect((await owner.delete(`/jobs/${quoteB.id}`)).status).toBe(204);
    const item = (await owner.post('/catalog/items', { kind: 'PART', code: 'P-1', name: 'Glass', defaultPriceCents: 100 })).body;
    expect((await owner.delete(`/catalog/items/${item.id}`)).status).toBe(204);

    const forManager = await list(a);
    expect(forManager.map((d) => d.type)).toEqual(['Customer']);
    expect(forManager[0]).toMatchObject({ id: customer, label: 'Dana Whitford', deletedBy: 'Manager A', restorePath: `/customers/${customer}/restore` });

    const forOwner = await list(owner);
    expect(forOwner.map((d) => d.label)).toEqual(['P-1 Glass', `Job #${quoteB.number}`, 'Dana Whitford']);
    expect(forOwner.find((d) => d.type === 'Job')).toMatchObject({ detail: 'Fleet Co · Quote', deletedBy: 'Owner' });

    expect((await list(owner, '?type=Job')).map((d) => d.id)).toEqual([quoteB.id]);
    expect((await list(owner, '?q=whit')).map((d) => d.id)).toEqual([customer]);
    expect((await owner.get('/deleted-records?type=Nope')).status).toBe(400);
    expect((await (await loginAs(app, EMAILS.techA)).get('/deleted-records')).status).toBe(403);
  });

  it('restores each kind through its restorePath', async () => {
    const owner = await loginAs(app, EMAILS.owner);
    const customer = await newCustomer(owner);
    await owner.delete(`/customers/${customer}`);
    const quote = await newQuote(await loginAs(app, EMAILS.managerA));
    expect((await owner.delete(`/jobs/${quote.id}`)).status).toBe(204);
    const supplier = (await owner.post('/suppliers', { name: 'Prairie Glass' })).body.id;
    await owner.delete(`/suppliers/${supplier}`);

    for (const d of await list(owner)) {
      const res = await owner.post(d.restorePath);
      expect([200, 201, 204]).toContain(res.status);
    }
    expect(await list(owner)).toEqual([]);
    expect((await owner.get(`/jobs/${quote.id}`)).body.deletedAt).toBeNull();
  });

  it('brings back a deleted job note and photo', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    const note = (await a.post(`/jobs/${fx.jobA}/notes`, { body: 'Bring the mirror bracket' })).body;
    const photo = (await a.agent.post(`/jobs/${fx.jobA}/photos`).set('x-glassdesk-client', 'test').field('caption', 'Chip').attach('file', PNG, 'chip.png')).body;
    expect((await a.delete(`/jobs/${fx.jobA}/notes/${note.id}`)).status).toBe(204);
    expect((await a.delete(`/jobs/${fx.jobA}/photos/${photo.id}`)).status).toBe(204);

    const deleted = await list(a);
    expect(deleted.map((d) => [d.type, d.label, d.detail])).toEqual([
      ['JobPhoto', 'Photo on job #1', 'Chip'],
      ['JobNote', 'Note on job #1', 'Bring the mirror bracket'],
    ]);
    for (const d of deleted) expect((await a.post(d.restorePath)).status).toBe(204);

    const job = (await a.get(`/jobs/${fx.jobA}`)).body;
    expect(job.notes.map((n: { id: string }) => n.id)).toContain(note.id);
    expect(job.photos.map((p: { id: string }) => p.id)).toContain(photo.id);
    expect((await a.get(`/jobs/${fx.jobA}/photos/${photo.id}`)).status).toBe(200);
    const actions = (await prisma.system.auditLog.findMany({ where: { entityId: { in: [note.id, photo.id] } }, orderBy: { id: 'asc' } })).map((e) => `${e.entityType}:${e.action}`);
    expect(actions).toEqual(['JobNote:create', 'JobPhoto:create', 'JobNote:delete', 'JobPhoto:delete', 'JobPhoto:restore', 'JobNote:restore']);

    // Not deleted, or another location's job: nothing to restore.
    expect((await a.post(`/jobs/${fx.jobA}/notes/${note.id}/restore`)).status).toBe(404);
    const tech = await loginAs(app, EMAILS.techB);
    expect((await tech.post(`/jobs/${fx.jobA}/notes/${note.id}/restore`)).status).toBe(404);
  });
});
