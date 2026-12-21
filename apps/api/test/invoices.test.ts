import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { PrismaService } from '../src/prisma/prisma.service';
import type { InvoiceDto } from '@glassdesk/shared';
import type { Test } from 'supertest';
import { renderInvoicePdf } from '../src/invoices/invoice-pdf';
import { EMAILS, seedFixtures, type Fixtures } from './fixtures';
import { createApp, loginAs } from './helpers';

let app: INestApplication;
let prisma: PrismaService;
let fx: Fixtures;
let windshield: string;
let customer: string;

beforeAll(async () => {
  ({ app, prisma } = await createApp());
});
beforeEach(async () => {
  fx = await seedFixtures(prisma.system);
  const db = prisma.system;
  const disclaimer = await db.disclaimer.create({ data: { name: 'Standard', body: 'Warranty covers leaks for the life of the vehicle.' } });
  const calibration = await db.disclaimer.create({ data: { name: 'Calibration', body: 'Camera calibrated to the maker’s spec.' } });
  await db.businessSettings.update({ where: { id: 1 }, data: { gstNumber: '123456789 RT0001', defaultDisclaimerId: disclaimer.id } });
  windshield = (
    await db.catalogItem.create({
      data: { kind: 'SERVICE', code: 'WS-STD', name: 'Windshield replacement', defaultPriceCents: 38900, disclaimerId: calibration.id },
    })
  ).id;
  customer = (
    await db.customer.create({
      data: {
        type: 'BUSINESS',
        displayName: 'Northside Motors',
        email: 'ap@northside.test',
        addressLine1: '100 Main St',
        city: 'Nisku',
        province: 'AB',
        postalCode: 'T9E 0A1',
        gstNumber: '987654321 RT0001',
        paymentTermsDays: 30,
        vehicles: { create: [{ year: 2021, make: 'Toyota', model: 'RAV4', vin: '2T3W1RFV8MW000001' }] },
      },
    })
  ).id;
});
afterAll(async () => {
  await app.close();
});

/** A completed job at location A with one windshield line. */
async function completedJob(extra: Record<string, unknown> = {}): Promise<string> {
  const c = await loginAs(app, EMAILS.managerA);
  const vehicle = await prisma.system.vehicle.findFirstOrThrow({ where: { customerId: customer } });
  const res = await c.post('/jobs', { customerId: customer, vehicleId: vehicle.id, poNumber: 'PO-77', lines: [{ catalogItemId: windshield, quantity: 1 }], ...extra });
  expect(res.status).toBe(201);
  await prisma.system.job.update({ where: { id: res.body.id }, data: { status: 'COMPLETED' } });
  return res.body.id;
}

describe('issuing an invoice', () => {
  it('snapshots the job, numbers the invoice, marks the job invoiced and audits it', async () => {
    const jobId = await completedJob();
    const c = await loginAs(app, EMAILS.managerA);
    expect((await c.get(`/jobs/${jobId}`)).body.canInvoice).toBe(true);

    const res = await c.post(`/jobs/${jobId}/invoice`, { notes: 'Thank you' });
    expect(res.status).toBe(201);
    const inv = res.body;
    expect(inv).toMatchObject({
      number: 3,
      status: 'ISSUED',
      billToName: 'Northside Motors',
      billToAddress: '100 Main St\nNisku, AB  T9E 0A1',
      billToEmail: 'ap@northside.test',
      poNumber: 'PO-77',
      customerGstNumber: '987654321 RT0001',
      businessGstNumber: '123456789 RT0001',
      vehicleDescription: '2021 Toyota RAV4',
      vin: '2T3W1RFV8MW000001',
      notes: 'Thank you',
      subtotalCents: 38900,
      taxCents: 1945,
      totalCents: 40845,
      balanceCents: 40845,
      taxBreakdown: [{ taxCode: 'GST', taxRateBps: 500, taxCents: 1945 }],
      issuer: { businessName: 'Test Glass', locationName: 'Alpha' },
      canVoid: true,
    });
    expect(inv.lines).toHaveLength(1);
    expect(inv.disclaimerText).toContain('Camera calibrated');
    expect(inv.disclaimerText).toContain('Warranty covers leaks');
    // Terms of 30 days on the account.
    const days = (Date.parse(inv.dueDate) - Date.parse(inv.issueDate)) / 86_400_000;
    expect(days).toBe(30);

    const job = (await c.get(`/jobs/${jobId}`)).body;
    expect(job.status).toBe('INVOICED');
    expect(job.invoice).toEqual({ id: inv.id, number: 3, status: 'ISSUED' });
    expect(job.canInvoice).toBe(false);
    expect(job.statusChanges.at(-1)).toMatchObject({ fromStatus: 'COMPLETED', toStatus: 'INVOICED', reason: 'Invoice #3' });

    const audit = await prisma.system.auditLog.findFirst({ where: { entityType: 'Invoice', entityId: inv.id, action: 'create' } });
    expect(audit).toMatchObject({ userId: fx.managerA, locationId: fx.locA });
  });

  it('never recalculates an issued invoice from current rates', async () => {
    const jobId = await completedJob();
    const c = await loginAs(app, EMAILS.managerA);
    const inv = (await c.post(`/jobs/${jobId}/invoice`, {})).body;
    await prisma.system.taxRate.update({ where: { id: fx.taxRate }, data: { rateBps: 1300 } });
    await prisma.system.catalogItem.update({ where: { id: windshield }, data: { defaultPriceCents: 99900 } });
    const again = (await c.get(`/invoices/${inv.id}`)).body;
    expect(again).toMatchObject({ subtotalCents: 38900, taxCents: 1945, totalCents: 40845 });
    expect(again.lines[0]).toMatchObject({ unitPriceCents: 38900, taxRateBps: 500, lineTaxCents: 1945 });
  });

  it('refuses jobs that are not completed, already invoiced or missing a required PO', async () => {
    const c = await loginAs(app, EMAILS.managerA);
    const vehicle = await prisma.system.vehicle.findFirstOrThrow({ where: { customerId: customer } });
    const open = await c.post('/jobs', { customerId: customer, vehicleId: vehicle.id, lines: [{ catalogItemId: windshield, quantity: 1 }] });
    expect((await c.post(`/jobs/${open.body.id}/invoice`, {})).status).toBe(409);

    // The fixture job already has invoice #1.
    expect((await c.post(`/jobs/${fx.jobA}/invoice`, {})).status).toBe(409);

    await prisma.system.customer.update({ where: { id: customer }, data: { poRequired: true } });
    const noPo = await completedJob({ poNumber: null });
    const res = await c.post(`/jobs/${noPo}/invoice`, {});
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/PO number/);
    expect((await c.get(`/jobs/${noPo}`)).body.canInvoice).toBe(false);
  });

  it('gives one invoice when two people press the button at once, with no gap in numbers', async () => {
    const jobId = await completedJob();
    const [a, b] = await Promise.all([loginAs(app, EMAILS.managerA), loginAs(app, EMAILS.owner)]);
    const results = await Promise.all([a.post(`/jobs/${jobId}/invoice`, {}), b.post(`/jobs/${jobId}/invoice`, {})]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
    const next = await completedJob();
    expect((await a.post(`/jobs/${next}/invoice`, {})).body.number).toBe(4);
  });
});

describe('voiding', () => {
  it('voids with a reason, reopens the job and never reuses the number', async () => {
    const jobId = await completedJob();
    const c = await loginAs(app, EMAILS.managerA);
    const inv = (await c.post(`/jobs/${jobId}/invoice`, {})).body;

    expect((await c.post(`/invoices/${inv.id}/void`, { reason: '' })).status).toBe(400);
    const res = await c.post(`/invoices/${inv.id}/void`, { reason: 'Wrong PO number' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'VOID', voidReason: 'Wrong PO number', voidedBy: { id: fx.managerA }, balanceCents: 0, canVoid: false });

    const job = (await c.get(`/jobs/${jobId}`)).body;
    expect(job.status).toBe('COMPLETED');
    expect(job.invoice).toBeNull();
    expect(job.statusChanges.at(-1).reason).toBe('Invoice #3 voided: Wrong PO number');

    const again = await c.post(`/jobs/${jobId}/invoice`, {});
    expect(again.body.number).toBe(4);
    expect((await c.post(`/invoices/${inv.id}/void`, { reason: 'twice' })).status).toBe(409);
    expect(await prisma.system.invoice.count({ where: { jobId } })).toBe(2);
  });

  it('refuses to void an invoice that has money paid on it', async () => {
    await prisma.system.invoice.update({ where: { id: fx.invoiceA }, data: { amountPaidCents: 500, status: 'PARTIALLY_PAID' } });
    const c = await loginAs(app, EMAILS.managerA);
    expect((await c.post(`/invoices/${fx.invoiceA}/void`, { reason: 'Mistake' })).status).toBe(409);
  });
});

describe('who sees invoices', () => {
  it("keeps each location's invoices to itself", async () => {
    const a = await loginAs(app, EMAILS.managerA);
    const list = (await a.get('/invoices')).body.items.map((i: { id: string }) => i.id);
    expect(list).toEqual([fx.invoiceA]);
    expect((await a.get(`/invoices/${fx.invoiceB}`)).status).toBe(404);
    expect((await a.post(`/invoices/${fx.invoiceB}/void`, { reason: 'Not mine' })).status).toBe(404);

    const owner = await loginAs(app, EMAILS.owner);
    expect((await owner.get('/invoices')).body.items).toHaveLength(2);
  });

  it('technicians and the shared iPad cannot see or issue invoices', async () => {
    const jobId = await completedJob();
    for (const email of [EMAILS.techA, EMAILS.deviceA]) {
      const c = await loginAs(app, email);
      expect((await c.get('/invoices')).status).toBe(403);
      expect((await c.post(`/jobs/${jobId}/invoice`, {})).status).toBe(403);
    }
    const tech = await loginAs(app, EMAILS.techA);
    expect((await tech.get(`/jobs/${jobId}`)).body.canInvoice).toBe(false);
  });

  it('finds invoices by number, PO and customer, and flags overdue ones', async () => {
    const owner = await loginAs(app, EMAILS.owner);
    expect((await owner.get('/invoices?q=%231')).body.items.map((i: { number: number }) => i.number)).toEqual([1]);
    expect((await owner.get('/invoices?q=fleet')).body.items).toHaveLength(2);
    // Fixture invoices fell due on 1 Dec 2026 with nothing paid.
    const overdue = (await owner.get('/invoices?overdue=true')).body.items;
    expect(overdue.length).toBeGreaterThan(0);
    expect(overdue.every((i: { overdue: boolean }) => i.overdue)).toBe(true);
  });
});

/** Reads a binary response body (supertest only buffers text and JSON by itself). */
const binary: Extract<Parameters<Test['parse']>[0], (res: never, cb: never) => void> = (res, cb) => {
  const chunks: Buffer[] = [];
  res.on('data', (c: Buffer) => chunks.push(c));
  res.on('end', () => cb(null, Buffer.concat(chunks)));
};
const pageCount = (pdf: Buffer) => pdf.toString('latin1').match(/\/Type \/Page\b(?!s)/g)?.length ?? 0;

describe('invoice PDF', () => {
  it('downloads the invoice as a PDF file, marked void once voided', async () => {
    const jobId = await completedJob();
    const c = await loginAs(app, EMAILS.managerA);
    const inv = (await c.post(`/jobs/${jobId}/invoice`, {})).body as InvoiceDto;

    const res = await c.get(`/invoices/${inv.id}/pdf`).buffer(true).parse(binary);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toBe('application/pdf');
    expect(res.headers['content-disposition']).toBe(`attachment; filename="invoice-${inv.number}.pdf"`);
    expect(res.headers['cache-control']).toBe('no-store');
    const pdf = res.body as Buffer;
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
    expect(pageCount(await renderInvoicePdf(inv, null, { compress: false }))).toBe(1);

    await c.post(`/invoices/${inv.id}/void`, { reason: 'Wrong PO number' });
    const voided = await c.get(`/invoices/${inv.id}/pdf`).buffer(true).parse(binary);
    expect(voided.headers['content-disposition']).toBe(`attachment; filename="invoice-${inv.number}-void.pdf"`);
  });

  it('runs onto more pages for a long invoice', async () => {
    const jobId = await completedJob();
    const c = await loginAs(app, EMAILS.managerA);
    const inv = (await c.post(`/jobs/${jobId}/invoice`, {})).body as InvoiceDto;
    const many = { ...inv, lines: Array.from({ length: 60 }, (_, i) => ({ ...inv.lines[0]!, id: String(i), description: `Fleet unit ${i + 1}` })) };
    expect(pageCount(await renderInvoicePdf(many, null, { compress: false }))).toBeGreaterThan(1);
  });

  it("follows the same access as viewing: other locations' invoices and technicians are refused", async () => {
    const a = await loginAs(app, EMAILS.managerA);
    expect((await a.get(`/invoices/${fx.invoiceB}/pdf`)).status).toBe(404);
    expect((await a.get(`/invoices/${fx.invoiceA}/pdf`).buffer(true).parse(binary)).status).toBe(200);
    const tech = await loginAs(app, EMAILS.techA);
    expect((await tech.get(`/invoices/${fx.invoiceA}/pdf`)).status).toBe(403);
  });
});
