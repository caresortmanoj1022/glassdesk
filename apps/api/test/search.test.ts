import type { INestApplication } from '@nestjs/common';
import type { SearchResultDto } from '@glassdesk/shared';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { PrismaService } from '../src/prisma/prisma.service';
import { EMAILS, seedFixtures, type Fixtures } from './fixtures';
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

const titles = (r: SearchResultDto, kind: string) => r.groups.find((g) => g.kind === kind)?.hits.map((h) => h.title) ?? [];
const kinds = (r: SearchResultDto) => r.groups.map((g) => g.kind);

describe('search box', () => {
  it('finds jobs, customers and invoices across every shop for the owner', async () => {
    const owner = await loginAs(app, EMAILS.owner);
    await owner.put('/auth/session/location', { locationId: null });
    const res = await owner.get('/search?q=fleet');
    expect(res.status).toBe(200);
    const body = res.body as SearchResultDto;
    expect(kinds(body)).toEqual(['job', 'customer', 'invoice']);
    expect(titles(body, 'job')).toEqual(['Job #2 · Fleet Co', 'Job #1 · Fleet Co']);
    expect(titles(body, 'customer')).toEqual(['Fleet Co']);
    expect(titles(body, 'invoice')).toEqual(['Invoice #2 · Fleet Co', 'Invoice #1 · Fleet Co']);
    // Several shops are in view, so each row says which one, and dates read DD/MM/YYYY.
    expect(body.groups.find((g) => g.kind === 'invoice')!.hits[1]!.detail).toBe('Unpaid · $105.00 · 01/11/2026 · AAA');
  });

  it("keeps a manager to their own shop's jobs and invoices", async () => {
    const manager = await loginAs(app, EMAILS.managerA);
    const body = (await manager.get('/search?q=fleet')).body as SearchResultDto;
    expect(titles(body, 'job')).toEqual(['Job #1 · Fleet Co']);
    expect(titles(body, 'invoice')).toEqual(['Invoice #1 · Fleet Co']);
    expect(body.groups.find((g) => g.kind === 'invoice')!.hits[0]!.detail).toBe('Unpaid · $105.00 · 01/11/2026');
    // Job #2 is at the other shop.
    expect((await manager.get('/search?q=%232')).body.groups).toEqual([]);
    expect(titles((await manager.get('/search?q=%231')).body, 'job')).toEqual(['Job #1 · Fleet Co']);
  });

  it('leaves out what the person may not see', async () => {
    await prisma.system.catalogItem.create({ data: { kind: 'PART', code: 'FW-FLEET', name: 'Fleet windshield', defaultPriceCents: 25000, trackInventory: true } });
    const tech = await loginAs(app, EMAILS.techA);
    const body = (await tech.get('/search?q=fleet')).body as SearchResultDto;
    // Technicians have no invoices or ordering.
    expect(kinds(body)).toEqual(['job', 'customer', 'item']);
    expect(body.groups.find((g) => g.kind === 'item')!.hits[0]).toMatchObject({
      title: 'FW-FLEET · Fleet windshield',
      detail: 'Part · $250.00',
      tracksStock: true,
    });
  });

  it('finds a customer by any way of typing their phone, or by plate', async () => {
    await prisma.system.customer.update({ where: { id: fx.customer }, data: { phone: '(780) 555-0101' } });
    await prisma.system.vehicle.create({ data: { customerId: fx.customer, year: 2021, make: 'Ford', model: 'F-150', licensePlate: 'CBX 1234' } });
    const owner = await loginAs(app, EMAILS.owner);
    expect(titles((await owner.get('/search?q=780%20555%200101')).body, 'customer')).toEqual(['Fleet Co']);
    const byPlate = (await owner.get('/search?q=cbx')).body as SearchResultDto;
    expect(byPlate.groups.find((g) => g.kind === 'customer')!.hits[0]!.detail).toBe('2021 Ford F-150 · CBX 1234');
  });

  it('finds orders by supplier and says when there are more than it shows', async () => {
    const supplier = await prisma.system.supplier.create({ data: { name: 'Prairie Glass' } });
    for (let n = 1; n <= 7; n++) {
      await prisma.system.purchaseOrder.create({ data: { number: n, locationId: fx.locA, supplierId: supplier.id, createdById: fx.owner } });
    }
    const owner = await loginAs(app, EMAILS.owner);
    const orders = ((await owner.get('/search?q=prairie')).body as SearchResultDto).groups.find((g) => g.kind === 'order')!;
    expect(orders.hits.map((h) => h.title)).toEqual([7, 6, 5, 4, 3].map((n) => `Order #${n} · Prairie Glass`));
    expect(orders.more).toBe(true);
  });

  it('needs at least two characters', async () => {
    const owner = await loginAs(app, EMAILS.owner);
    expect((await owner.get('/search?q=f')).status).toBe(400);
  });
});
