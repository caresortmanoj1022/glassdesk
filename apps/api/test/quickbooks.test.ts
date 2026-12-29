import { randomBytes } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { resetEnvCache } from '../src/config/env';
import type { PrismaService } from '../src/prisma/prisma.service';
import { QuickBooksHttp } from '../src/quickbooks/quickbooks.client';
import { QuickBooksKeys } from '../src/quickbooks/quickbooks.keys';
import { EMAILS, seedFixtures, type Fixtures } from './fixtures';
import { createApp, loginAs, type Client } from './helpers';

const QB_ENV = {
  QUICKBOOKS_CLIENT_ID: 'test-client',
  QUICKBOOKS_CLIENT_SECRET: 'test-secret',
  QUICKBOOKS_TOKEN_KEY: randomBytes(32).toString('base64'),
  QUICKBOOKS_ENVIRONMENT: 'sandbox',
  QUICKBOOKS_REDIRECT_URI: '',
};
const saved: Record<string, string | undefined> = {};

/** Stands in for Intuit: OAuth token endpoint, revoke, CompanyInfo and Department queries. */
class FakeIntuit {
  calls: { url: string; method: string; body: string }[] = [];
  refreshFails = false;
  departments = [
    { Id: '1', Name: 'Nisku' },
    { Id: '2', Name: 'Leduc' },
  ];
  /** Inactive locations: QuickBooks refuses a new one with the same name. */
  inactiveDepartments: string[] = [];
  trackLocations = true;
  private issued = 0;

  fetch: typeof fetch = async (input, init) => {
    const url = String(input);
    const body = typeof init?.body === 'string' ? init.body : '';
    this.calls.push({ url, method: init?.method ?? 'GET', body });
    const json = (status: number, data: unknown) =>
      new Response(JSON.stringify(data), {
        status,
        headers: { 'content-type': 'application/json' },
      });
    if (url.includes('/oauth2/v1/tokens/bearer')) {
      const form = new URLSearchParams(body);
      if (
        form.get('code') === 'bad' ||
        (form.get('grant_type') === 'refresh_token' && this.refreshFails)
      ) {
        return json(400, { error: 'invalid_grant' });
      }
      this.issued += 1;
      return json(200, {
        access_token: `access-${this.issued}`,
        refresh_token: `refresh-${this.issued}`,
        expires_in: 3600,
        x_refresh_token_expires_in: 8_726_400,
      });
    }
    if (url.includes('/tokens/revoke')) return new Response('', { status: 200 });
    if (url.includes('/companyinfo/'))
      return json(200, { CompanyInfo: { CompanyName: 'Sandbox Glass Co' } });
    if (url.includes('/query?') && url.includes('Preferences'))
      return json(200, {
        QueryResponse: {
          Preferences: [{ AccountingInfoPrefs: { TrackDepartments: this.trackLocations } }],
        },
      });
    if (url.includes('/query?'))
      return json(200, { QueryResponse: { Department: this.departments } });
    if (url.includes('/department?') && init?.method === 'POST') {
      const { Name } = JSON.parse(body) as { Name: string };
      if (this.inactiveDepartments.includes(Name) || this.departments.some((d) => d.Name === Name))
        return json(400, {
          Fault: { Error: [{ Message: 'Duplicate Name Exists Error', code: '6240' }] },
        });
      const made = { Id: String(100 + this.departments.length), Name };
      this.departments.push(made);
      return json(200, { Department: made });
    }
    return json(404, {});
  };

  grants = (type: string) =>
    this.calls.filter((c) => new URLSearchParams(c.body).get('grant_type') === type);
}

let app: INestApplication;
let prisma: PrismaService;
let fx: Fixtures;
let intuit: FakeIntuit;
let owner: Client;

beforeAll(async () => {
  for (const [k, v] of Object.entries(QB_ENV)) {
    saved[k] = process.env[k];
    process.env[k] = v;
  }
  resetEnvCache();
  ({ app, prisma } = await createApp());
});
beforeEach(async () => {
  fx = await seedFixtures(prisma.system);
  intuit = new FakeIntuit();
  app.get(QuickBooksHttp).fetch = intuit.fetch;
  app.get(QuickBooksKeys).forget();
  owner = await loginAs(app, EMAILS.owner);
});
afterAll(async () => {
  await app.close();
  for (const [k, v] of Object.entries(saved)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  resetEnvCache();
});

/** Starts connecting and returns Intuit's sign-in URL. */
async function start(c: Client, locationId: string | null = null): Promise<URL> {
  const res = await c.post('/quickbooks/connect', { locationId });
  expect(res.status, JSON.stringify(res.body)).toBe(200);
  return new URL(res.body.url);
}

/** Intuit sending the browser back; returns where the API redirects it. */
async function callback(c: Client, params: Record<string, string>): Promise<string> {
  const res = await c.get(`/quickbooks/callback?${new URLSearchParams(params)}`);
  expect(res.status).toBe(302);
  return res.headers.location as string;
}

async function connect(
  c: Client,
  realmId: string,
  locationId: string | null = null,
): Promise<string> {
  const url = await start(c, locationId);
  return callback(c, { code: 'good', state: url.searchParams.get('state')!, realmId });
}

describe('QuickBooks connection', () => {
  it('is only for the owner', async () => {
    const manager = await loginAs(app, EMAILS.managerA);
    expect((await manager.get('/quickbooks')).status).toBe(403);
    expect((await manager.post('/quickbooks/connect', {})).status).toBe(403);

    const res = await owner.get('/quickbooks');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      configured: true,
      environment: 'sandbox',
      mode: 'ONE_COMPANY',
      connections: [],
    });
    expect(res.body.shops).toHaveLength(2);
  });

  it('connects one company for the business and keeps the tokens encrypted', async () => {
    const url = await start(owner);
    expect(url.origin + url.pathname).toBe('https://appcenter.intuit.com/connect/oauth2');
    expect(url.searchParams.get('client_id')).toBe('test-client');
    expect(url.searchParams.get('scope')).toBe('com.intuit.quickbooks.accounting');
    expect(url.searchParams.get('redirect_uri')).toBe(
      'http://localhost:3000/api/quickbooks/callback',
    );

    const next = await callback(owner, {
      code: 'good',
      state: url.searchParams.get('state')!,
      realmId: '9130',
    });
    expect(next).toBe('/settings/quickbooks?connected=1');

    const status = (await owner.get('/quickbooks')).body;
    expect(status.connections).toEqual([
      expect.objectContaining({
        locationId: null,
        realmId: '9130',
        companyName: 'Sandbox Glass Co',
        status: 'CONNECTED',
        connectedByName: expect.any(String),
      }),
    ]);
    expect(JSON.stringify(status)).not.toContain('access-1');

    const row = await prisma.system.quickBooksConnection.findFirstOrThrow();
    expect(row.accessToken).not.toContain('access-1');
    expect(row.refreshToken).not.toContain('refresh-1');

    const audit = await prisma.system.auditLog.findFirstOrThrow({ where: { action: 'connect' } });
    expect(JSON.stringify([audit.before, audit.after])).not.toMatch(/access-1|refresh-1/);
    expect(audit.after).toMatchObject({ accessToken: '[redacted]', refreshToken: '[redacted]' });
  });

  it('accepts the callback only on the session that started it, unchanged and in time', async () => {
    const state = (await start(owner)).searchParams.get('state')!;
    const other = await loginAs(app, EMAILS.owner);
    expect(await callback(other, { code: 'good', state, realmId: '1' })).toBe(
      '/settings/quickbooks?error=expired',
    );
    expect(await callback(owner, { code: 'good', state: `${state}x`, realmId: '1' })).toBe(
      '/settings/quickbooks?error=expired',
    );
    expect(await callback(owner, { error: 'access_denied', state })).toBe(
      '/settings/quickbooks?error=denied',
    );
    expect(await callback(owner, { code: 'bad', state, realmId: '1' })).toBe(
      '/settings/quickbooks?error=failed',
    );
    expect(await prisma.system.quickBooksConnection.count()).toBe(0);
    expect(intuit.grants('authorization_code')).toHaveLength(1);
  });

  it('changes the setup only while nothing is connected; disconnecting revokes the token', async () => {
    await connect(owner, '9130');
    const blocked = await owner.put('/quickbooks/mode', { mode: 'PER_LOCATION' });
    expect(blocked.status).toBe(409);

    const { id } = (await owner.get('/quickbooks')).body.connections[0];
    expect((await owner.delete(`/quickbooks/connections/${id}`)).status).toBe(204);
    const revoke = intuit.calls.find((c) => c.url.includes('/tokens/revoke'));
    expect(JSON.parse(revoke!.body)).toEqual({ token: 'refresh-1' });
    expect(
      await prisma.system.auditLog.count({ where: { action: 'disconnect', entityId: id } }),
    ).toBe(1);

    const changed = await owner.put('/quickbooks/mode', { mode: 'PER_LOCATION' });
    expect(changed.status).toBe(200);
    expect(changed.body.mode).toBe('PER_LOCATION');
    expect(await prisma.system.auditLog.count({ where: { action: 'quickbooks_mode' } })).toBe(1);
  });

  it('connects a company per shop, never the same company twice', async () => {
    expect((await owner.post('/quickbooks/connect', { locationId: fx.locA })).status).toBe(400);
    await owner.put('/quickbooks/mode', { mode: 'PER_LOCATION' });
    expect((await owner.post('/quickbooks/connect', {})).status).toBe(400);

    expect(await connect(owner, 'realm-a', fx.locA)).toBe('/settings/quickbooks?connected=1');
    expect((await owner.post('/quickbooks/connect', { locationId: fx.locA })).status).toBe(409);
    expect(await connect(owner, 'realm-a', fx.locB)).toBe('/settings/quickbooks?error=in_use');
    expect(await connect(owner, 'realm-b', fx.locB)).toBe('/settings/quickbooks?connected=1');

    const { connections } = (await owner.get('/quickbooks')).body;
    expect(
      connections
        .map((c: { locationId: string; realmId: string }) => [c.locationId, c.realmId])
        .sort(),
    ).toEqual(
      [
        [fx.locA, 'realm-a'],
        [fx.locB, 'realm-b'],
      ].sort(),
    );
  });

  it('refuses a callback after the setup changed underneath it', async () => {
    const state = (await start(owner)).searchParams.get('state')!;
    await owner.put('/quickbooks/mode', { mode: 'PER_LOCATION' });
    expect(await callback(owner, { code: 'good', state, realmId: '1' })).toBe(
      '/settings/quickbooks?error=mode',
    );
  });

  it('tags each shop with a QuickBooks Location', async () => {
    expect((await owner.get('/quickbooks/locations')).status).toBe(409);
    await connect(owner, '9130');

    const options = await owner.get('/quickbooks/locations');
    expect(options.body).toEqual([
      { id: '2', name: 'Leduc' },
      { id: '1', name: 'Nisku' },
    ]);
    expect(intuit.calls.at(-1)!.url).toContain(
      'query?query=select%20*%20from%20Department%20where%20Active%20%3D%20true',
    );

    const set = await owner.put(`/quickbooks/shops/${fx.locA}`, { quickbooksLocationId: '1' });
    expect(set.status).toBe(200);
    expect(set.body.shops.find((s: { id: string }) => s.id === fx.locA)).toMatchObject({
      quickbooksLocationId: '1',
      quickbooksLocationName: 'Nisku',
    });
    expect(
      (await owner.put(`/quickbooks/shops/${fx.locA}`, { quickbooksLocationId: '99' })).status,
    ).toBe(400);

    const cleared = await owner.put(`/quickbooks/shops/${fx.locA}`, { quickbooksLocationId: null });
    expect(
      cleared.body.shops.find((s: { id: string }) => s.id === fx.locA).quickbooksLocationId,
    ).toBeNull();
    expect(await prisma.system.auditLog.count({ where: { action: 'quickbooks_location' } })).toBe(
      2,
    );
  });

  it('creates a shop\'s location in QuickBooks and tags the shop with it', async () => {
    await connect(owner, '9130');
    const shopName = (await prisma.system.location.findUniqueOrThrow({ where: { id: fx.locA } }))
      .name;
    const create = (id: string) => owner.post(`/quickbooks/shops/${id}/create-location`);

    // Location tracking is off in this QuickBooks: say how to turn it on, and create nothing.
    intuit.trackLocations = false;
    const off = await create(fx.locA);
    expect(off.status).toBe(400);
    expect(off.body.message).toContain('Track locations');
    expect(intuit.calls.some((c) => c.url.includes('/department?'))).toBe(false);

    intuit.trackLocations = true;
    intuit.inactiveDepartments = [shopName];
    const inactive = await create(fx.locA);
    expect(inactive.status).toBe(400);
    expect(inactive.body.message).toContain('inactive');

    intuit.inactiveDepartments = [];
    const made = await create(fx.locA);
    expect(made.status).toBe(201);
    const posted = intuit.calls.find((c) => c.url.includes('/department?'))!;
    expect(posted.url).toContain('sandbox-quickbooks.api.intuit.com/v3/company/9130/department');
    expect(JSON.parse(posted.body)).toEqual({ Name: shopName });
    expect(made.body.shops.find((s: { id: string }) => s.id === fx.locA)).toMatchObject({
      quickbooksLocationId: '102',
      quickbooksLocationName: shopName,
    });
    expect(await prisma.system.auditLog.count({ where: { action: 'quickbooks_location' } })).toBe(
      1,
    );

    // A location with the shop's name already there is used, not made twice.
    const posts = intuit.calls.filter((c) => c.url.includes('/department?')).length;
    await prisma.system.location.update({ where: { id: fx.locB }, data: { name: 'leduc' } });
    const reused = await create(fx.locB);
    expect(reused.body.shops.find((s: { id: string }) => s.id === fx.locB)).toMatchObject({
      quickbooksLocationId: '2',
    });
    expect(intuit.calls.filter((c) => c.url.includes('/department?')).length).toBe(posts);

  });

  it('refreshes an expiring token, and asks to reconnect when QuickBooks refuses it', async () => {
    await connect(owner, '9130');
    const expire = () =>
      prisma.system.quickBooksConnection.updateMany({
        data: { accessTokenExpiresAt: new Date(Date.now() - 1000) },
      });

    await expire();
    expect((await owner.get('/quickbooks/locations')).status).toBe(200);
    expect(intuit.grants('refresh_token')).toHaveLength(1);
    expect(intuit.calls.at(-1)!.url).toContain(
      'sandbox-quickbooks.api.intuit.com/v3/company/9130/',
    );

    await expire();
    intuit.refreshFails = true;
    expect((await owner.get('/quickbooks/locations')).status).toBe(409);
    const [conn] = (await owner.get('/quickbooks')).body.connections;
    expect(conn.status).toBe('NEEDS_RECONNECT');

    // Connecting again fixes the same connection.
    intuit.refreshFails = false;
    expect(await connect(owner, '9130')).toBe('/settings/quickbooks?connected=1');
    const after = (await owner.get('/quickbooks')).body.connections;
    expect(after).toEqual([
      expect.objectContaining({ id: conn.id, status: 'CONNECTED', lastError: null }),
    ]);
  });

  it('stays off without app keys', async () => {
    process.env.QUICKBOOKS_CLIENT_ID = '';
    resetEnvCache();
    try {
      expect((await owner.get('/quickbooks')).body.configured).toBe(false);
      expect((await owner.post('/quickbooks/connect', {})).status).toBe(400);
    } finally {
      process.env.QUICKBOOKS_CLIENT_ID = QB_ENV.QUICKBOOKS_CLIENT_ID;
      resetEnvCache();
    }
  });
});

/** Runs `fn` with some QUICKBOOKS_* variables changed, then puts them back. */
async function withEnv(vars: Record<string, string>, fn: () => Promise<void>): Promise<void> {
  const before = Object.fromEntries(Object.keys(vars).map((k) => [k, process.env[k]]));
  Object.assign(process.env, vars);
  resetEnvCache();
  app.get(QuickBooksKeys).forget();
  try {
    await fn();
  } finally {
    for (const [k, v] of Object.entries(before)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
    resetEnvCache();
    app.get(QuickBooksKeys).forget();
  }
}

const NO_SERVER_KEYS = { QUICKBOOKS_CLIENT_ID: '', QUICKBOOKS_CLIENT_SECRET: '' };
const KEYS = { clientId: 'owner-app-id', clientSecret: 'owner-app-secret', environment: 'sandbox' };

describe('QuickBooks app keys in Settings', () => {
  it('are locked when the server sets them', async () => {
    const res = await owner.get('/quickbooks');
    expect(res.body.appKeys).toMatchObject({
      source: 'server',
      clientId: 'test-c…',
      secretSet: true,
      canEdit: false,
      redirectUri: 'http://localhost:3000/api/quickbooks/callback',
    });
    expect(JSON.stringify(res.body)).not.toContain('test-secret');
    expect((await owner.put('/quickbooks/app-keys', KEYS)).status).toBe(409);
  });

  it('are owner only', async () => {
    await withEnv(NO_SERVER_KEYS, async () => {
      const manager = await loginAs(app, EMAILS.managerA);
      expect((await manager.put('/quickbooks/app-keys', KEYS)).status).toBe(403);
    });
  });

  it('are saved encrypted, never sent back, and used to connect', async () => {
    await withEnv(NO_SERVER_KEYS, async () => {
      expect((await owner.get('/quickbooks')).body).toMatchObject({
        configured: false,
        appKeys: { source: null, secretSet: false, canEdit: true },
      });
      expect((await owner.put('/quickbooks/app-keys', { ...KEYS, clientSecret: '' })).status).toBe(400);
      expect((await owner.put('/quickbooks/app-keys', { ...KEYS, clientId: '' })).status).toBe(400);

      const res = await owner.put('/quickbooks/app-keys', KEYS);
      expect(res.status, JSON.stringify(res.body)).toBe(200);
      expect(res.body).toMatchObject({
        configured: true,
        appKeys: { source: 'settings', clientId: 'owner-app-id', secretSet: true, environment: 'sandbox' },
      });
      expect(JSON.stringify(res.body)).not.toContain('owner-app-secret');

      const row = await prisma.system.businessSettings.findUniqueOrThrow({ where: { id: 1 } });
      expect(row.quickbooksClientSecret).toMatch(/^v1\./);
      expect(row.quickbooksClientSecret).not.toContain('owner-app-secret');
      const audit = await prisma.system.auditLog.findFirstOrThrow({ where: { action: 'quickbooks_keys' } });
      expect(JSON.stringify([audit.before, audit.after])).not.toContain('owner-app-secret');
      expect(audit.after).toMatchObject({ quickbooksClientId: 'owner-app-id', quickbooksClientSecret: '[redacted]' });

      const url = await start(owner);
      expect(url.searchParams.get('client_id')).toBe('owner-app-id');
      expect(await connect(owner, '9130')).toBe('/settings/quickbooks?connected=1');
      const token = intuit.calls.find((c) => c.url.includes('/tokens/bearer'));
      expect(token).toBeDefined();
      const conn = await prisma.system.quickBooksConnection.findFirstOrThrow();
      expect(conn.status).toBe('CONNECTED');
    });
  });

  it('keep the app while connected, but the secret can be replaced', async () => {
    await withEnv(NO_SERVER_KEYS, async () => {
      expect((await owner.put('/quickbooks/app-keys', KEYS)).status).toBe(200);
      expect(await connect(owner, '9130')).toBe('/settings/quickbooks?connected=1');

      expect((await owner.put('/quickbooks/app-keys', { ...KEYS, clientId: 'another-app' })).status).toBe(409);
      expect((await owner.put('/quickbooks/app-keys', { ...KEYS, environment: 'production' })).status).toBe(409);

      const rotated = await owner.put('/quickbooks/app-keys', { ...KEYS, clientSecret: 'new-secret' });
      expect(rotated.status).toBe(200);
      // An empty secret keeps the saved one.
      expect((await owner.put('/quickbooks/app-keys', { ...KEYS, clientSecret: '' })).status).toBe(200);
      expect((await owner.get('/quickbooks')).body.configured).toBe(true);
    });
  });

  it('cannot be stored without the server encryption key', async () => {
    await withEnv({ ...NO_SERVER_KEYS, QUICKBOOKS_TOKEN_KEY: '' }, async () => {
      expect((await owner.get('/quickbooks')).body.appKeys).toMatchObject({
        missingEncryptionKey: true,
        canEdit: false,
      });
      expect((await owner.put('/quickbooks/app-keys', KEYS)).status).toBe(409);
    });
  });
});
