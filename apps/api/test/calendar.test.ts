import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { PrismaService } from '../src/prisma/prisma.service';
import { EMAILS, seedFixtures, type Fixtures } from './fixtures';
import { createApp, loginAs } from './helpers';

let app: INestApplication;
let prisma: PrismaService;
let fx: Fixtures;

const START = new Date('2026-12-10T16:00:00Z'); // 09:00 in Edmonton
const END = new Date('2026-12-10T18:00:00Z');
const RANGE = '/calendar/events?from=2026-12-07T00:00:00Z&to=2026-12-14T00:00:00Z';

beforeAll(async () => {
  ({ app, prisma } = await createApp());
});
beforeEach(async () => {
  fx = await seedFixtures(prisma.system);
  // Both fixture jobs become schedulable appointments on the same morning.
  await prisma.system.job.updateMany({
    data: { status: 'SCHEDULED', scheduledStart: START, scheduledEnd: END },
  });
  await prisma.system.job.update({ where: { id: fx.jobA }, data: { assignedUserId: fx.techA } });
});
afterAll(async () => {
  await app.close();
});

describe('calendar', () => {
  it('lists only appointments at the user\'s location', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const res = await c.get(RANGE);
    expect(res.status).toBe(200);
    expect(res.body.map((e: { id: string }) => e.id)).toEqual([fx.jobA]);
    expect(res.body[0]).toMatchObject({
      number: 1,
      title: 'Windshield',
      customerName: 'Fleet Co',
      assignedUser: { id: fx.techA, name: 'Tech A' },
      canReschedule: true,
    });
  });

  it('owner on "all locations" sees both; filters by technician and unassigned', async () => {
    const c = await loginAs(app, EMAILS.owner);
    expect((await c.get(RANGE)).body).toHaveLength(2);
    expect((await c.get(`${RANGE}&assignee=${fx.techA}`)).body.map((e: { id: string }) => e.id)).toEqual([fx.jobA]);
    expect((await c.get(`${RANGE}&assignee=unassigned`)).body.map((e: { id: string }) => e.id)).toEqual([fx.jobB]);
  });

  it('only returns appointments overlapping the range, and hides cancelled ones', async () => {
    const c = await loginAs(app, EMAILS.owner);
    expect((await c.get('/calendar/events?from=2026-12-11T00:00:00Z&to=2026-12-12T00:00:00Z')).body).toHaveLength(0);
    await prisma.system.job.update({ where: { id: fx.jobB }, data: { status: 'CANCELLED' } });
    expect((await c.get(RANGE)).body).toHaveLength(1);
  });

  it('validates the range', async () => {
    const c = await loginAs(app, EMAILS.owner);
    expect((await c.get('/calendar/events?from=2026-12-14T00:00:00Z&to=2026-12-07T00:00:00Z')).status).toBe(400);
    expect((await c.get('/calendar/events?from=2026-01-01T00:00:00Z&to=2026-06-01T00:00:00Z')).status).toBe(400);
  });

  it('returns details with lines and notes, but not for another location', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const ok = await c.get(`/calendar/events/${fx.jobA}`);
    expect(ok.status).toBe(200);
    expect(ok.body.lines).toHaveLength(1);
    expect(ok.body.notes).toHaveLength(1);
    expect((await c.get(`/calendar/events/${fx.jobB}`)).status).toBe(404);
  });

  it('reschedules and reassigns, and writes the change to the audit log', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const res = await c.patch(`/calendar/events/${fx.jobA}`, {
      scheduledStart: '2026-12-11T17:00:00Z',
      scheduledEnd: '2026-12-11T18:30:00Z',
      assignedUserId: fx.managerA,
    });
    expect(res.status).toBe(200);
    expect(res.body.start).toBe('2026-12-11T17:00:00.000Z');
    expect(res.body.assignedUser.id).toBe(fx.managerA);
    const audit = await prisma.system.auditLog.findFirstOrThrow({ where: { entityId: fx.jobA, action: 'reschedule' } });
    expect(audit.locationId).toBe(fx.locA);
    expect(audit.userId).toBe(fx.managerA);
    expect((audit.before as { assignedUserId: string }).assignedUserId).toBe(fx.techA);
  });

  it('cannot move another location\'s job or assign someone from another location', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const body = { scheduledStart: '2026-12-11T17:00:00Z', scheduledEnd: '2026-12-11T18:00:00Z' };
    expect((await c.patch(`/calendar/events/${fx.jobB}`, body)).status).toBe(404);
    expect((await c.patch(`/calendar/events/${fx.jobA}`, { ...body, assignedUserId: fx.techB })).status).toBe(400);
    const jobB = await prisma.system.job.findUniqueOrThrow({ where: { id: fx.jobB } });
    expect(jobB.scheduledStart).toEqual(START);
  });

  it('refuses to move finished jobs and bad times', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    expect(
      (await c.patch(`/calendar/events/${fx.jobA}`, { scheduledStart: '2026-12-11T18:00:00Z', scheduledEnd: '2026-12-11T17:00:00Z' })).status,
    ).toBe(400);
    await prisma.system.job.update({ where: { id: fx.jobA }, data: { status: 'COMPLETED' } });
    expect(
      (await c.patch(`/calendar/events/${fx.jobA}`, { scheduledStart: '2026-12-11T17:00:00Z', scheduledEnd: '2026-12-11T18:00:00Z' })).status,
    ).toBe(409);
    expect((await c.get(RANGE)).body[0].canReschedule).toBe(false);
  });

  it('the shared iPad can view but not move until someone unlocks it', async () => {
    const d = await loginAs(app, EMAILS.deviceA);
    const list = await d.get(RANGE);
    expect(list.status).toBe(200);
    expect(list.body[0].canReschedule).toBe(false);
    expect(
      (await d.patch(`/calendar/events/${fx.jobA}`, { scheduledStart: '2026-12-11T17:00:00Z', scheduledEnd: '2026-12-11T18:00:00Z' })).status,
    ).toBe(403);
  });

  it('lists bookable staff at the active location', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const res = await c.get('/calendar/staff');
    expect(res.body.map((u: { id: string }) => u.id).sort()).toEqual([fx.managerA, fx.techA].sort());
  });
});
