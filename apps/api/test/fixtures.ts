import { Prisma, PrismaClient } from '@prisma/client';
import argon2 from 'argon2';

export const PASSWORD = 'Password123!';
export const PIN = '1234';

export interface Fixtures {
  locA: string;
  locB: string;
  owner: string;
  managerA: string;
  managerB: string;
  techA: string;
  techB: string;
  deviceA: string;
  customer: string;
  jobA: string;
  jobB: string;
  invoiceA: string;
  invoiceB: string;
  paymentB: string;
  taxRate: string;
}

export const EMAILS = {
  owner: 'owner@test.local',
  managerA: 'manager.a@test.local',
  managerB: 'manager.b@test.local',
  techA: 'tech.a@test.local',
  techB: 'tech.b@test.local',
  deviceA: 'device.a@test.local',
} as const;

/** Wipes the test DB and creates two locations with staff and business data at each. */
export async function seedFixtures(prisma: PrismaClient): Promise<Fixtures> {
  const tables = await prisma.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
  await prisma.$executeRawUnsafe(
    `TRUNCATE TABLE ${tables.map((t) => `"public"."${t.tablename}"`).join(', ')} RESTART IDENTITY CASCADE`,
  );
  // The fixture jobs and invoices below use numbers 1 and 2.
  await prisma.numberSequence.createMany({
    data: [
      { key: 'job', nextValue: 3 },
      { key: 'invoice', nextValue: 3 },
      { key: 'stock_count', nextValue: 1 },
      { key: 'stock_transfer', nextValue: 1 },
      { key: 'purchase_order', nextValue: 1 },
    ],
  });

  const tax = await prisma.taxRate.create({ data: { code: 'GST', name: 'GST', rateBps: 500 } });
  await prisma.businessSettings.create({ data: { id: 1, legalName: 'Test Glass Ltd.', displayName: 'Test Glass' } });
  const locA = await prisma.location.create({ data: { code: 'AAA', name: 'Alpha', defaultTaxRateId: tax.id } });
  const locB = await prisma.location.create({ data: { code: 'BBB', name: 'Bravo', defaultTaxRateId: tax.id } });

  const passwordHash = await argon2.hash(PASSWORD, { type: argon2.argon2id });
  const pinHash = await argon2.hash(PIN, { type: argon2.argon2id });
  const mk = (email: string, name: string, role: Prisma.UserCreateInput['role'], locs: string[], pin = false) =>
    prisma.user.create({
      data: {
        email,
        name,
        role,
        passwordHash,
        pinHash: pin ? pinHash : null,
        locations: { create: locs.map((locationId) => ({ locationId })) },
      },
    });
  const owner = await mk(EMAILS.owner, 'Owner', 'OWNER', []);
  const managerA = await mk(EMAILS.managerA, 'Manager A', 'MANAGER', [locA.id], true);
  const managerB = await mk(EMAILS.managerB, 'Manager B', 'MANAGER', [locB.id]);
  const techA = await mk(EMAILS.techA, 'Tech A', 'TECHNICIAN', [locA.id], true);
  const techB = await mk(EMAILS.techB, 'Tech B', 'TECHNICIAN', [locB.id], true);
  const deviceA = await mk(EMAILS.deviceA, 'Device A', 'SHARED_DEVICE', [locA.id]);

  const customer = await prisma.customer.create({ data: { type: 'BUSINESS', displayName: 'Fleet Co' } });
  const job = (locationId: string, number: number) =>
    prisma.job.create({
      data: {
        number,
        locationId,
        customerId: customer.id,
        createdById: owner.id,
        status: 'INVOICED',
        subtotalCents: 10000,
        taxCents: 500,
        totalCents: 10500,
        lines: {
          create: [
            {
              sortOrder: 0,
              kind: 'SERVICE',
              description: 'Windshield',
              quantity: new Prisma.Decimal(1),
              unitPriceCents: 10000,
              taxable: true,
              taxRateBps: 500,
              lineSubtotalCents: 10000,
              lineTaxCents: 500,
              lineTotalCents: 10500,
            },
          ],
        },
        notes: { create: [{ authorId: owner.id, body: `note at ${locationId}` }] },
      },
    });
  const jobA = await job(locA.id, 1);
  const jobB = await job(locB.id, 2);
  const invoice = (locationId: string, jobId: string, number: number) =>
    prisma.invoice.create({
      data: {
        number,
        locationId,
        jobId,
        customerId: customer.id,
        issueDate: new Date('2026-11-01'),
        dueDate: new Date('2026-12-01'),
        billToName: 'Fleet Co',
        subtotalCents: 10000,
        taxCents: 500,
        totalCents: 10500,
        createdById: owner.id,
      },
    });
  const invoiceA = await invoice(locA.id, jobA.id, 1);
  const invoiceB = await invoice(locB.id, jobB.id, 2);
  const paymentB = await prisma.payment.create({
    data: {
      locationId: locB.id,
      customerId: customer.id,
      method: 'CHEQUE',
      amountCents: 10500,
      receivedAt: new Date(),
      recordedById: owner.id,
      allocations: { create: [{ invoiceId: invoiceB.id, amountCents: 10500 }] },
    },
  });
  await prisma.auditLog.createMany({
    data: [
      { entityType: 'Job', entityId: jobA.id, action: 'create', locationId: locA.id },
      { entityType: 'Job', entityId: jobB.id, action: 'create', locationId: locB.id },
    ],
  });

  return {
    locA: locA.id,
    locB: locB.id,
    owner: owner.id,
    managerA: managerA.id,
    managerB: managerB.id,
    techA: techA.id,
    techB: techB.id,
    deviceA: deviceA.id,
    customer: customer.id,
    jobA: jobA.id,
    jobB: jobB.id,
    invoiceA: invoiceA.id,
    invoiceB: invoiceB.id,
    paymentB: paymentB.id,
    taxRate: tax.id,
  };
}
