import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { PrismaService } from '../src/prisma/prisma.service';
import { EMAILS, PIN, seedFixtures, type Fixtures } from './fixtures';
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

describe('shared device', () => {
  it('has only read access until a technician unlocks it', async () => {
    const d = await loginAs(app, EMAILS.deviceA);
    const me = await d.get('/auth/me');
    expect(me.body.effectiveRole).toBe('SHARED_DEVICE');
    expect(me.body.actingUser).toBeNull();
    expect((await d.get('/users')).status).toBe(403);
  });

  it('lists only PIN users at the device location', async () => {
    const d = await loginAs(app, EMAILS.deviceA);
    const res = await d.get('/auth/device/users');
    expect(res.body.map((u: { id: string }) => u.id).sort()).toEqual([fx.managerA, fx.techA].sort());
  });

  it('cannot be unlocked by staff from another location', async () => {
    const d = await loginAs(app, EMAILS.deviceA);
    expect((await d.post('/auth/device/unlock', { userId: fx.techB, pin: PIN })).status).toBe(404);
  });

  it('unlocks with the right PIN, acts as that person and records both in the audit log', async () => {
    const d = await loginAs(app, EMAILS.deviceA);
    expect((await d.post('/auth/device/unlock', { userId: fx.techA, pin: '0000' })).status).toBe(401);
    expect((await d.post('/auth/device/unlock', { userId: fx.techA, pin: PIN })).status).toBe(200);
    const me = await d.get('/auth/me');
    expect(me.body.actingUser.id).toBe(fx.techA);
    expect(me.body.effectiveRole).toBe('TECHNICIAN');
    expect(me.body.locations.map((l: { id: string }) => l.id)).toEqual([fx.locA]);
    const entry = await prisma.system.auditLog.findFirstOrThrow({ where: { action: 'device_unlock' } });
    expect(entry.userId).toBe(fx.deviceA);
    expect(entry.actingUserId).toBe(fx.techA);

    expect((await d.post('/auth/device/lock')).status).toBe(200);
    expect((await d.get('/auth/me')).body.actingUser).toBeNull();
  });

  it('a manager unlocking the device gets manager permissions, limited to the device location', async () => {
    const d = await loginAs(app, EMAILS.deviceA);
    await d.post('/auth/device/unlock', { userId: fx.managerA, pin: PIN });
    const users = await d.get('/users');
    expect(users.status).toBe(200);
    expect(users.body.some((u: { id: string }) => u.id === fx.techB)).toBe(false);
  });

  it('locks the PIN after 5 wrong attempts', async () => {
    const d = await loginAs(app, EMAILS.deviceA);
    for (let i = 0; i < 5; i++) await d.post('/auth/device/unlock', { userId: fx.techA, pin: '0000' });
    expect((await d.post('/auth/device/unlock', { userId: fx.techA, pin: PIN })).status).toBe(423);
    // the technician's own password login is not locked by PIN failures
    expect((await loginAs(app, EMAILS.techA)).cookie).toBeDefined();
  });

  it('locks the PIN when 5 wrong PINs arrive at once', async () => {
    const d = await loginAs(app, EMAILS.deviceA);
    await Promise.all(Array.from({ length: 5 }, () => d.post('/auth/device/unlock', { userId: fx.techA, pin: '0000' })));
    expect((await d.post('/auth/device/unlock', { userId: fx.techA, pin: PIN })).status).toBe(423);
  });

  it('auto-locks after 15 minutes idle', async () => {
    const d = await loginAs(app, EMAILS.deviceA);
    await d.post('/auth/device/unlock', { userId: fx.techA, pin: PIN });
    await prisma.system.session.updateMany({
      where: { userId: fx.deviceA },
      data: { lastSeenAt: new Date(Date.now() - 16 * 60_000) },
    });
    const me = await d.get('/auth/me');
    expect(me.body.actingUser).toBeNull();
    expect(me.body.effectiveRole).toBe('SHARED_DEVICE');
  });

  it('device endpoints are only for shared device accounts', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    expect((await c.get('/auth/device/users')).status).toBe(403);
  });
});
