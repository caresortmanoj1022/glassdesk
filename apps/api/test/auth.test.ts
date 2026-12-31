import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { PrismaService } from '../src/prisma/prisma.service';
import { EMAILS, PASSWORD, seedFixtures, type Fixtures } from './fixtures';
import { Client, createApp, loginAs } from './helpers';
import { nodeOffsetMinutes } from '../src/health/clock-check';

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

describe('auth', () => {
  it('health is public', async () => {
    const res = await new Client(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.db).toBe('ok');
    expect(['ok', 'out-of-date']).toContain(res.body.clock);
  });

  it('works out a time zone offset by this Node\'s rules', () => {
    const at = new Date('2026-12-30T12:00:00Z');
    expect(nodeOffsetMinutes('UTC', at)).toBe(0);
    expect(nodeOffsetMinutes('Asia/Kolkata', at)).toBe(330);
    expect(nodeOffsetMinutes('America/Toronto', at)).toBe(-300);
  });

  it('rejects requests without a session', async () => {
    expect((await new Client(app).get('/auth/me')).status).toBe(401);
    expect((await new Client(app).get('/users')).status).toBe(401);
  });

  it('logs in, sets an httpOnly cookie and stores only a hash of the token', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    expect(c.cookie).toMatch(/HttpOnly/i);
    expect(c.cookie).toMatch(/SameSite=Lax/i);
    const token = decodeURIComponent(c.cookie!.split(';')[0]!.split('=')[1]!);
    const sessions = await prisma.system.session.findMany({ where: { userId: fx.managerA } });
    expect(sessions).toHaveLength(1);
    expect(sessions[0]!.id).not.toBe(token);
    expect(sessions[0]!.id).toMatch(/^[0-9a-f]{64}$/);

    const me = await c.get('/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(EMAILS.managerA);
    expect(me.body.effectiveRole).toBe('MANAGER');
    expect(me.body.locations.map((l: { id: string }) => l.id)).toEqual([fx.locA]);
    expect(me.body.activeLocationId).toBe(fx.locA);
    expect(me.body.canSeeAllLocations).toBe(false);
  });

  it('gives the same error for an unknown email and a wrong password', async () => {
    const a = await new Client(app).post('/auth/login', { email: 'nobody@test.local', password: PASSWORD });
    const b = await new Client(app).post('/auth/login', { email: EMAILS.managerA, password: 'wrong-password' });
    expect(a.status).toBe(401);
    expect(b.status).toBe(401);
    expect(a.body.message).toBe(b.body.message);
  });

  it('normalises the email', async () => {
    const res = await new Client(app).post('/auth/login', { email: '  Manager.A@TEST.local ', password: PASSWORD });
    expect(res.status).toBe(200);
  });

  it('validates the body', async () => {
    const res = await new Client(app).post('/auth/login', { email: 'not-an-email' });
    expect(res.status).toBe(400);
    expect(res.body.issues.length).toBeGreaterThan(0);
  });

  it('locks the account after 5 failed attempts, even for the right password', async () => {
    const c = new Client(app);
    for (let i = 0; i < 5; i++) {
      expect((await c.post('/auth/login', { email: EMAILS.techA, password: 'nope-nope' })).status).toBe(401);
    }
    const res = await c.post('/auth/login', { email: EMAILS.techA, password: PASSWORD });
    expect(res.status).toBe(423);
    const audit = await prisma.system.auditLog.findMany({ where: { entityId: fx.techA, action: 'login_locked' } });
    expect(audit).toHaveLength(1);
  });

  it('blocks deleted and inactive users', async () => {
    await prisma.system.user.update({ where: { id: fx.techA }, data: { deletedAt: new Date() } });
    await prisma.system.user.update({ where: { id: fx.techB }, data: { isActive: false } });
    expect((await new Client(app).post('/auth/login', { email: EMAILS.techA, password: PASSWORD })).status).toBe(401);
    expect((await new Client(app).post('/auth/login', { email: EMAILS.techB, password: PASSWORD })).status).toBe(401);
  });

  it('ends an existing session when the user is deactivated', async () => {
    const c = await loginAs(app, EMAILS.techA);
    await prisma.system.user.update({ where: { id: fx.techA }, data: { isActive: false } });
    expect((await c.get('/auth/me')).status).toBe(401);
  });

  it('logout revokes the session server-side', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const stolenCookie = c.cookie!.split(';')[0]!;
    expect((await c.post('/auth/logout')).status).toBe(200);
    const replay = await new Client(app).agent.get('/auth/me').set('Cookie', stolenCookie);
    expect(replay.status).toBe(401);
  });

  it('rejects expired sessions', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    await prisma.system.session.updateMany({ where: { userId: fx.managerA }, data: { expiresAt: new Date(Date.now() - 1000) } });
    expect((await c.get('/auth/me')).status).toBe(401);
  });

  it('requires the client header and a matching origin on writes (CSRF)', async () => {
    const c = await loginAs(app, EMAILS.owner);
    const noHeader = await c.agent.post('/auth/logout');
    expect(noHeader.status).toBe(403);
    const badOrigin = await c.agent.post('/auth/logout').set('x-glassdesk-client', 'web').set('Origin', 'https://evil.example');
    expect(badOrigin.status).toBe(403);
    expect((await c.get('/auth/me')).status).toBe(200);
  });

  it('changes the password and signs out other sessions', async () => {
    const first = await loginAs(app, EMAILS.managerA);
    const second = await loginAs(app, EMAILS.managerA);
    const wrong = await second.post('/auth/change-password', { currentPassword: 'bad', newPassword: 'NewPassword456!' });
    expect(wrong.status).toBe(401);
    const ok = await second.post('/auth/change-password', { currentPassword: PASSWORD, newPassword: 'NewPassword456!' });
    expect(ok.status).toBe(200);
    expect((await first.get('/auth/me')).status).toBe(401);
    expect((await second.get('/auth/me')).status).toBe(200);
    expect((await new Client(app).post('/auth/login', { email: EMAILS.managerA, password: 'NewPassword456!' })).status).toBe(200);
  });

  it('writes login and logout to the audit log', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    await c.post('/auth/logout');
    const actions = (await prisma.system.auditLog.findMany({ where: { entityId: fx.managerA }, orderBy: { id: 'asc' } })).map((a) => a.action);
    expect(actions).toEqual(['login', 'logout']);
  });
});
