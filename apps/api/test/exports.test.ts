import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { PrismaService } from '../src/prisma/prisma.service';
import { EMAILS, seedFixtures, type Fixtures } from './fixtures';
import { albertaTime, createApp, loginAs, type Client as TestClient } from './helpers';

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

async function ownerAll(): Promise<TestClient> {
  const owner = await loginAs(app, EMAILS.owner);
  await owner.put('/auth/session/location', { locationId: null });
  return owner;
}

/** Rows of a CSV body, BOM removed, split on CRLF (cells in these tests hold no line breaks). */
function rows(text: string): string[] {
  expect(text.charCodeAt(0)).toBe(0xfeff);
  return text.slice(1).split('\r\n').filter(Boolean);
}

describe('CSV exports', () => {
  it('gives a manager only their location’s jobs and payments, as a download', async () => {
    const a = await loginAs(app, EMAILS.managerA);
    const res = await a.get('/exports/jobs.csv');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toBe('text/csv; charset=utf-8');
    expect(res.headers['content-disposition']).toBe('attachment; filename="jobs-AAA.csv"');
    const jobs = rows(res.text);
    expect(jobs[0]).toMatch(/^Job #,Status,Location,Customer,/);
    expect(jobs.slice(1)).toHaveLength(1);
    expect(jobs[1]).toMatch(/^1,Invoiced,AAA,Fleet Co,/);
    expect(jobs[1]).toContain(',100,5,105,1,'); // subtotal, GST, total in dollars, then invoice #1

    // The fixture payment is at Bravo.
    expect(rows((await a.get('/exports/payments.csv')).text).slice(1)).toHaveLength(0);
    const b = await loginAs(app, EMAILS.managerB);
    const payments = rows((await b.get('/exports/payments.csv')).text);
    expect(payments.slice(1)).toHaveLength(1);
    // Users are location-scoped, so a manager doesn't see the owner's name (same as the payments page).
    expect(payments[1]).toContain(',BBB,Fleet Co,Cheque,,105,105,0,2,Received,,,');
    const o = await ownerAll();
    expect(rows((await o.get('/exports/payments.csv')).text)[1]).toContain(',Received,,Owner,');
  });

  it('gives the owner every location when viewing all, and keeps out deleted jobs', async () => {
    const o = await ownerAll();
    await prisma.system.job.update({ where: { id: fx.jobB }, data: { deletedAt: new Date() } });
    await prisma.system.job.create({ data: { number: 3, locationId: fx.locB, customerId: fx.customer, createdById: fx.owner } });
    const res = await o.get('/exports/jobs.csv');
    expect(res.headers['content-disposition']).toBe('attachment; filename="jobs-all.csv"');
    expect(rows(res.text).slice(1).map((r) => r.split(',').slice(0, 3).join(','))).toEqual(['1,Invoiced,AAA', '3,Quote,BBB']);
  });

  it('filters by day in Alberta time, inclusive of the end day', async () => {
    const o = await ownerAll();
    // 06:59 UTC on Dec 1 is still Nov 30 in Edmonton (UTC−7); 07:00 is midnight Dec 1.
    await prisma.system.job.update({ where: { id: fx.jobA }, data: { createdAt: albertaTime('2026-11-30', '23:59') } });
    await prisma.system.job.update({ where: { id: fx.jobB }, data: { createdAt: albertaTime('2026-12-01', '23:59') } });
    let res = await o.get('/exports/jobs.csv?from=2026-12-01&to=2026-12-01');
    expect(res.headers['content-disposition']).toBe('attachment; filename="jobs-all-from-2026-12-01-to-2026-12-01.csv"');
    expect(rows(res.text).slice(1).map((r) => r.split(',')[0])).toEqual(['2']);
    res = await o.get('/exports/jobs.csv?to=2026-11-30');
    expect(rows(res.text).slice(1).map((r) => r.split(',')[0])).toEqual(['1']);

    res = await o.get('/exports/jobs.csv?from=2026-12-05&to=2026-12-01');
    expect(res.status).toBe(400);
    res = await o.get('/exports/payments.csv?from=yesterday');
    expect(res.status).toBe(400);
  });

  it('quotes awkward text and stops names from running as spreadsheet formulas', async () => {
    await prisma.system.customer.create({
      data: { type: 'RETAIL', displayName: '=HYPERLINK("http://x","click")', notes: 'Prefers mornings, "early"', taxExempt: true },
    });
    const o = await ownerAll();
    const res = await o.get('/exports/customers.csv');
    expect(res.headers['content-disposition']).toBe('attachment; filename="customers.csv"');
    const lines = rows(res.text);
    expect(lines).toHaveLength(3);
    const evil = lines.find((l) => l.includes('HYPERLINK'))!;
    expect(evil.startsWith(`"'=HYPERLINK(""http://x"",""click"")",Retail,`)).toBe(true);
    expect(evil).toContain(',Yes,'); // tax exempt
    expect(evil).toContain(',"Prefers mornings, ""early""",');
  });

  it('is for owners and managers only', async () => {
    const t = await loginAs(app, EMAILS.techA);
    for (const kind of ['customers', 'jobs', 'payments']) {
      expect((await t.get(`/exports/${kind}.csv`)).status).toBe(403);
    }
  });
});
