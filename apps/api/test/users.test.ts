import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { PrismaService } from '../src/prisma/prisma.service';
import { EMAILS, seedFixtures, type Fixtures } from './fixtures';
import { Client, createApp, loginAs } from './helpers';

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

describe('users and locations administration', () => {
  it('owner creates a user; duplicate email is rejected; audit hides secrets', async () => {
    const c = await loginAs(app, EMAILS.owner);
    const body = { email: 'x@test.local', name: 'X', role: 'TECHNICIAN', password: 'Password123!', locationIds: [fx.locA, fx.locB], pin: '5555' };
    const res = await c.post('/users', body);
    expect(res.status).toBe(201);
    expect(res.body.locationIds.sort()).toEqual([fx.locA, fx.locB].sort());
    expect(res.body).not.toHaveProperty('passwordHash');
    expect((await c.post('/users', body)).status).toBe(409);
    const audit = await prisma.system.auditLog.findFirstOrThrow({ where: { entityId: res.body.id, action: 'create' } });
    const after = audit.after as Record<string, unknown>;
    expect(after.passwordHash).toBe('[redacted]');
    expect(after.pinHash).toBe('[redacted]');
    expect(audit.userId).toBe(fx.owner);
  });

  it('soft deletes and restores a user, and signs them out', async () => {
    const owner = await loginAs(app, EMAILS.owner);
    const tech = await loginAs(app, EMAILS.techA);
    expect((await owner.delete(`/users/${fx.techA}`)).status).toBe(204);
    expect((await tech.get('/auth/me')).status).toBe(401);
    expect((await owner.get('/users')).body.some((u: { id: string }) => u.id === fx.techA)).toBe(false);
    expect((await owner.get('/users?includeDeleted=true')).body.some((u: { id: string }) => u.id === fx.techA)).toBe(true);
    expect((await owner.post(`/users/${fx.techA}/restore`)).status).toBe(200);
    expect((await new Client(app).login(EMAILS.techA)).cookie).toBeDefined();
  });

  it('protects the last owner and the current user', async () => {
    const owner = await loginAs(app, EMAILS.owner);
    expect((await owner.delete(`/users/${fx.owner}`)).status).toBe(400);
    expect((await owner.patch(`/users/${fx.owner}`, { role: 'MANAGER' })).status).toBe(400);
  });

  it('keeps a shared device at exactly one location', async () => {
    const owner = await loginAs(app, EMAILS.owner);
    expect((await owner.put(`/users/${fx.deviceA}/locations`, { locationIds: [fx.locA, fx.locB] })).status).toBe(400);
    expect((await owner.put(`/users/${fx.deviceA}/locations`, { locationIds: [] })).status).toBe(400);
    expect((await owner.put(`/users/${fx.deviceA}/locations`, { locationIds: [fx.locB] })).status).toBe(200);

    // A manager who sees only one of a technician's two locations cannot make them a shared device.
    expect((await owner.put(`/users/${fx.techA}/locations`, { locationIds: [fx.locA, fx.locB] })).status).toBe(200);
    const manager = await loginAs(app, EMAILS.managerA);
    expect((await manager.patch(`/users/${fx.techA}`, { role: 'SHARED_DEVICE' })).status).toBe(400);
  });

  it('reset password signs the user out everywhere', async () => {
    const owner = await loginAs(app, EMAILS.owner);
    const tech = await loginAs(app, EMAILS.techA);
    expect((await owner.post(`/users/${fx.techA}/reset-password`, { newPassword: 'Another12345' })).status).toBe(200);
    expect((await tech.get('/auth/me')).status).toBe(401);
  });

  it('owner manages locations with soft delete and restore', async () => {
    const c = await loginAs(app, EMAILS.owner);
    const created = await c.post('/locations', { code: 'cal1', name: 'Calgary', defaultTaxRateId: fx.taxRate, postalCode: 't2p1j9' });
    expect(created.status).toBe(201);
    expect(created.body.code).toBe('CAL1');
    expect(created.body.postalCode).toBe('T2P 1J9');
    expect(created.body.timezone).toBe('America/Edmonton');
    expect((await c.post('/locations', { code: 'CAL1', name: 'Dup', defaultTaxRateId: fx.taxRate })).status).toBe(409);
    expect((await c.delete(`/locations/${created.body.id}`)).status).toBe(204);
    expect((await c.get('/locations')).body).toHaveLength(2);
    expect((await c.post(`/locations/${created.body.id}/restore`)).status).toBe(200);
    expect((await c.get('/locations')).body).toHaveLength(3);
  });

  it('locations keep opening hours for the calendar, shared through the session', async () => {
    const c = await loginAs(app, EMAILS.owner);
    expect((await c.get('/locations')).body[0]).toMatchObject({ opensAt: '08:30', closesAt: '17:00', openDays: [0, 1, 2, 3, 4, 5, 6] });
    const res = await c.patch(`/locations/${fx.locA}`, { opensAt: '09:00', openDays: [6, 1, 2, 2] });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ opensAt: '09:00', closesAt: '17:00', openDays: [1, 2, 6] });
    expect((await c.patch(`/locations/${fx.locA}`, { closesAt: '08:00' })).status).toBe(400);
    expect((await c.patch(`/locations/${fx.locA}`, { opensAt: '9am' })).status).toBe(400);
    expect((await c.patch(`/locations/${fx.locA}`, { openDays: [] })).status).toBe(400);
    expect((await c.patch(`/locations/${fx.locA}`, { name: 'Alpha 2' })).body).toMatchObject({ opensAt: '09:00', openDays: [1, 2, 6] });
    const me = (await c.get('/auth/me')).body;
    expect(me.locations.find((l: { id: string }) => l.id === fx.locA)).toMatchObject({ opensAt: '09:00', closesAt: '17:00', openDays: [1, 2, 6] });
  });

  it('business settings: everyone reads, only the owner writes', async () => {
    const tech = await loginAs(app, EMAILS.techA);
    expect((await tech.get('/settings/business')).status).toBe(200);
    expect((await tech.patch('/settings/business', { displayName: 'X' })).status).toBe(403);
    const owner = await loginAs(app, EMAILS.owner);
    const res = await owner.patch('/settings/business', { gstNumber: '123456789rt0001' });
    expect(res.status).toBe(200);
    expect(res.body.gstNumber).toBe('123456789RT0001');
  });
});
