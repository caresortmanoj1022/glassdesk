/**
 * Development seed: realistic fake data.
 * 2 locations, 5 users, 30 customers, 60 vehicles, 20 services (+ glass parts), 100 jobs,
 * with invoices and payments for finished jobs (including multi-invoice business payments).
 *
 * WIPES the database first. Refuses to run with NODE_ENV=production.
 * All seed logins use the password "Password123!".
 */
import { fakerEN_CA as faker } from '@faker-js/faker';
import { Prisma, PrismaClient, type JobStatus, type PaymentMethod } from '@prisma/client';
import { calculateLine, GST_BPS, sumLines } from '@glassdesk/shared';
import argon2 from 'argon2';

const prisma = new PrismaClient();
const TZ = 'America/Edmonton';
const PASSWORD = 'Password123!';

faker.seed(20261202);

// ───────── time helpers (wall-clock time in Edmonton -> UTC instant)

function tzOffsetMs(date: Date): number {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: TZ,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  );
  const asUtc = Date.UTC(+parts.year!, +parts.month! - 1, +parts.day!, +parts.hour!, +parts.minute!, +parts.second!);
  return asUtc - date.getTime();
}

const todayParts = (() => {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(new Date())
      .map((x) => [x.type, x.value]),
  );
  return { y: +p.year!, m: +p.month! - 1, d: +p.day! };
})();

/** Edmonton wall time `days` from today at hour:minute, as a UTC Date. */
function localTime(days: number, hour: number, minute = 0): Date {
  const guess = new Date(Date.UTC(todayParts.y, todayParts.m, todayParts.d + days, hour, minute));
  return new Date(guess.getTime() - tzOffsetMs(guess));
}

/** Calendar date (for @db.Date columns). */
function localDate(days: number): Date {
  return new Date(Date.UTC(todayParts.y, todayParts.m, todayParts.d + days));
}

// ───────── reference data

const SERVICES: { code: string; name: string; price: number; taxable?: boolean }[] = [
  { code: 'WS-STD', name: 'Windshield replacement - standard', price: 38900 },
  { code: 'WS-HUD', name: 'Windshield replacement - heads-up display', price: 89900 },
  { code: 'WS-SENSOR', name: 'Windshield replacement - rain/light sensor', price: 54900 },
  { code: 'CHIP-1', name: 'Rock chip repair - first chip', price: 5900 },
  { code: 'CHIP-ADD', name: 'Rock chip repair - each additional chip', price: 2000 },
  { code: 'CRACK-6', name: 'Crack repair up to 6 inches', price: 8900 },
  { code: 'ADAS-STATIC', name: 'Forward camera calibration - static', price: 29900 },
  { code: 'ADAS-DYNAMIC', name: 'Forward camera calibration - dynamic', price: 19900 },
  { code: 'DOOR-GLASS', name: 'Door glass replacement', price: 27900 },
  { code: 'BACK-GLASS', name: 'Back glass replacement', price: 44900 },
  { code: 'QTR-GLASS', name: 'Quarter glass replacement', price: 24900 },
  { code: 'SUNROOF', name: 'Sunroof glass replacement', price: 52900 },
  { code: 'MIRROR', name: 'Side mirror glass replacement', price: 9900 },
  { code: 'HEAVY-WS', name: 'Heavy equipment windshield install', price: 64900 },
  { code: 'RV-WS', name: 'RV windshield install', price: 119900 },
  { code: 'CLEANUP', name: 'Broken glass cleanup and vacuum', price: 4900 },
  { code: 'LEAK-TEST', name: 'Leak test and reseal', price: 7900 },
  { code: 'MOULDING', name: 'Moulding replacement', price: 6900 },
  { code: 'RUST-TREAT', name: 'Pinch weld rust treatment', price: 5900 },
  { code: 'DISPOSAL', name: 'Glass disposal fee', price: 1500 },
];

const PARTS: { code: string; name: string; price: number }[] = [
  { code: 'GD-WS-1001', name: 'Windshield - full-size pickup, acoustic', price: 32900 },
  { code: 'GD-WS-1002', name: 'Windshield - full-size pickup, camera bracket', price: 41900 },
  { code: 'GD-WS-1003', name: 'Windshield - compact SUV, rain sensor', price: 37900 },
  { code: 'GD-WS-1004', name: 'Windshield - mid-size sedan', price: 24900 },
  { code: 'GD-WS-1005', name: 'Windshield - cargo van', price: 29900 },
  { code: 'GD-WS-1006', name: 'Windshield - heads-up display, acoustic', price: 74900 },
  { code: 'GD-DG-2001', name: 'Front door glass - pickup, driver side', price: 18900 },
  { code: 'GD-BG-3001', name: 'Back glass - pickup, sliding, heated', price: 39900 },
  { code: 'GD-MLD-4001', name: 'Windshield moulding kit', price: 4500 },
  { code: 'GD-URE-5001', name: 'Urethane adhesive kit', price: 3500 },
  { code: 'GD-CLIP-6001', name: 'Retainer clip set', price: 1200 },
  { code: 'GD-PRM-7001', name: 'Glass primer', price: 1800 },
];

const VEHICLES: [string, string[]][] = [
  ['Ford', ['F-150', 'F-250 Super Duty', 'Escape', 'Explorer', 'Transit']],
  ['Ram', ['1500', '2500', 'ProMaster']],
  ['Chevrolet', ['Silverado 1500', 'Equinox', 'Tahoe', 'Express']],
  ['GMC', ['Sierra 1500', 'Yukon', 'Terrain']],
  ['Toyota', ['RAV4', 'Tacoma', 'Tundra', 'Corolla', 'Highlander']],
  ['Honda', ['CR-V', 'Civic', 'Pilot']],
  ['Hyundai', ['Tucson', 'Santa Fe', 'Elantra']],
  ['Subaru', ['Outback', 'Forester']],
  ['Jeep', ['Grand Cherokee', 'Wrangler']],
  ['Nissan', ['Rogue', 'Frontier']],
];

const VIN_CHARS = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789';
const fakeVin = () => Array.from({ length: 17 }, () => faker.helpers.arrayElement([...VIN_CHARS])).join('');

const DISCLAIMER = `Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.`;

async function wipe(): Promise<void> {
  const tables = await prisma.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
  const list = tables.map((t) => `"public"."${t.tablename}"`).join(', ');
  await prisma.$executeRawUnsafe(`TRUNCATE TABLE ${list} RESTART IDENTITY CASCADE`);
}

async function main(): Promise<void> {
  if (process.env.NODE_ENV === 'production') throw new Error('Refusing to seed a production database');
  console.info('Wiping database...');
  await wipe();

  // ───── business, tax, tiers, disclaimer
  const gst = await prisma.taxRate.create({ data: { code: 'GST', name: 'GST', rateBps: GST_BPS } });
  const disclaimer = await prisma.disclaimer.create({ data: { name: 'Standard glass warranty', body: DISCLAIMER } });
  await prisma.businessSettings.create({
    data: {
      id: 1,
      legalName: 'Perfect Auto Glass Ltd.',
      displayName: 'Perfect Auto Glass',
      gstNumber: '123456789 RT0001',
      phone: '780-555-0142',
      email: 'office@example.com',
      addressLine1: '1001 Example Ave',
      city: 'Nisku',
      province: 'AB',
      postalCode: 'T9E 0A1',
      defaultPaymentTermsDays: 30,
      defaultDisclaimerId: disclaimer.id,
    },
  });
  const [retail, dealer, fleet] = await Promise.all([
    prisma.priceTier.create({ data: { code: 'RETAIL', name: 'Retail', isDefault: true, sortOrder: 0 } }),
    prisma.priceTier.create({ data: { code: 'DEALER', name: 'Dealer', sortOrder: 1 } }),
    prisma.priceTier.create({ data: { code: 'FLEET', name: 'Fleet', sortOrder: 2 } }),
  ]);
  const tierDiscount = new Map([
    [retail.id, 0],
    [dealer.id, 15],
    [fleet.id, 10],
  ]);

  // ───── locations
  const nisku = await prisma.location.create({
    data: {
      code: 'NIS',
      name: 'Nisku',
      phone: '780-555-0142',
      addressLine1: '1001 Example Ave',
      city: 'Nisku',
      postalCode: 'T9E 0A1',
      defaultTaxRateId: gst.id,
      openDays: [1, 2, 3, 4, 5, 6],
    },
  });
  const leduc = await prisma.location.create({
    data: {
      code: 'LED',
      name: 'Leduc',
      phone: '780-555-0177',
      addressLine1: '2002 Sample St',
      city: 'Leduc',
      postalCode: 'T9E 0B2',
      defaultTaxRateId: gst.id,
      openDays: [1, 2, 3, 4, 5, 6],
    },
  });

  // ───── users (5)
  const passwordHash = await argon2.hash(PASSWORD, { type: argon2.argon2id });
  const pin = (p: string) => argon2.hash(p, { type: argon2.argon2id });
  const owner = await prisma.user.create({
    data: { email: 'owner@example.com', name: 'Olivia Owner', role: 'OWNER', passwordHash },
  });
  const manager = await prisma.user.create({
    data: {
      email: 'manager.nisku@example.com',
      name: 'Marcus Manager',
      role: 'MANAGER',
      passwordHash,
      pinHash: await pin('9999'),
      locations: { create: [{ locationId: nisku.id }] },
    },
  });
  const tech1 = await prisma.user.create({
    data: {
      email: 'tech1@example.com',
      name: 'Tara Technician',
      role: 'TECHNICIAN',
      passwordHash,
      pinHash: await pin('1111'),
      locations: { create: [{ locationId: nisku.id }] },
    },
  });
  const tech2 = await prisma.user.create({
    data: {
      email: 'tech2@example.com',
      name: 'Liam Technician',
      role: 'TECHNICIAN',
      passwordHash,
      pinHash: await pin('2222'),
      locations: { create: [{ locationId: leduc.id }] },
    },
  });
  await prisma.user.create({
    data: {
      email: 'ipad.nisku@example.com',
      name: 'Nisku shop iPad',
      role: 'SHARED_DEVICE',
      passwordHash,
      locations: { create: [{ locationId: nisku.id }] },
    },
  });

  // ───── catalogue
  const services = [];
  for (const s of SERVICES) {
    const item = await prisma.catalogItem.create({
      data: {
        kind: 'SERVICE',
        code: s.code,
        name: s.name,
        defaultPriceCents: s.price,
        taxable: s.taxable ?? true,
        disclaimerId: s.code.startsWith('WS') || s.code.startsWith('CHIP') ? disclaimer.id : null,
        prices: {
          create: [dealer, fleet].map((t) => ({
            priceTierId: t.id,
            priceCents: Math.round((s.price * (100 - tierDiscount.get(t.id)!)) / 100),
          })),
        },
      },
    });
    services.push(item);
  }
  const parts = [];
  for (const p of PARTS) {
    parts.push(
      await prisma.catalogItem.create({
        data: { kind: 'PART', code: p.code, name: p.name, defaultPriceCents: p.price, trackInventory: true },
      }),
    );
  }
  const serviceByCode = new Map(services.map((s) => [s.code, s]));
  const priceFor = (item: { defaultPriceCents: number }, tierId: string) =>
    Math.round((item.defaultPriceCents * (100 - (tierDiscount.get(tierId) ?? 0))) / 100);

  // ───── customers (20 retail + 10 business) and vehicles (60)
  const customers: { id: string; type: 'RETAIL' | 'BUSINESS'; tierId: string; terms: number | null; name: string; gst: string | null; email: string | null; address: string; poRequired: boolean; homeLocation: string }[] = [];
  for (let i = 0; i < 20; i++) {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const city = faker.helpers.arrayElement(['Nisku', 'Leduc', 'Edmonton', 'Beaumont', 'Devon']);
    const c = await prisma.customer.create({
      data: {
        type: 'RETAIL',
        firstName,
        lastName,
        displayName: `${firstName} ${lastName}`,
        email: faker.internet.email({ firstName, lastName, provider: 'example.com' }).toLowerCase(),
        phone: faker.helpers.replaceSymbols('780-555-####'),
        addressLine1: faker.location.streetAddress(),
        city,
        province: 'AB',
        postalCode: faker.helpers.replaceSymbols('T#? #?#').toUpperCase(),
        priceTierId: retail.id,
      },
    });
    customers.push({ id: c.id, type: 'RETAIL', tierId: retail.id, terms: null, name: c.displayName, gst: null, email: c.email, address: `${c.addressLine1}\n${city}, AB ${c.postalCode}`, poRequired: false, homeLocation: city === 'Leduc' ? leduc.id : nisku.id });
  }
  const BUSINESS_NAMES = [
    'Northgate Motors',
    'Prairie Ridge Auto Sales',
    'Riverbend Truck Centre',
    'Westfield Chrysler Dealer',
    'Aspen Valley Motors',
    'Leduc Oilfield Services Fleet',
    'Capital Courier Fleet',
    'Badlands Rentals',
    'Sunrise Plumbing & Heating',
    'Tri-County Utilities Fleet',
  ];
  for (let i = 0; i < 10; i++) {
    const isDealer = i < 5;
    const tier = isDealer ? dealer : fleet;
    const name = BUSINESS_NAMES[i]!;
    const c = await prisma.customer.create({
      data: {
        type: 'BUSINESS',
        companyName: name,
        displayName: name,
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        email: `ap@${name.toLowerCase().replace(/[^a-z]+/g, '')}.example.com`,
        phone: faker.helpers.replaceSymbols('780-555-####'),
        addressLine1: faker.location.streetAddress(),
        city: i % 3 === 0 ? 'Leduc' : 'Edmonton',
        province: 'AB',
        postalCode: faker.helpers.replaceSymbols('T#? #?#').toUpperCase(),
        gstNumber: `${faker.string.numeric(9)} RT0001`,
        priceTierId: tier.id,
        paymentTermsDays: 30,
        poRequired: i % 2 === 0,
      },
    });
    customers.push({ id: c.id, type: 'BUSINESS', tierId: tier.id, terms: 30, name, gst: c.gstNumber, email: c.email, address: `${c.addressLine1}\n${c.city}, AB ${c.postalCode}`, poRequired: c.poRequired, homeLocation: i % 3 === 0 ? leduc.id : nisku.id });
  }

  const vehiclesByCustomer = new Map<string, { id: string; label: string; vin: string }[]>();
  const vehicleOwners = [
    ...customers.filter((c) => c.type === 'RETAIL').map((c) => c.id), // 20
    ...faker.helpers.arrayElements(customers.filter((c) => c.type === 'RETAIL'), 8).map((c) => c.id), // +8
  ];
  const businessIds = customers.filter((c) => c.type === 'BUSINESS').map((c) => c.id);
  for (let i = 0; i < 32; i++) vehicleOwners.push(businessIds[i % businessIds.length]!); // +32 = 60
  for (const customerId of vehicleOwners) {
    const [make, models] = faker.helpers.arrayElement(VEHICLES);
    const model = faker.helpers.arrayElement(models);
    const year = faker.number.int({ min: 2012, max: 2025 });
    const vin = fakeVin();
    const v = await prisma.vehicle.create({
      data: {
        customerId,
        year,
        make,
        model,
        vin,
        licensePlate: faker.helpers.replaceSymbols('???-####').toUpperCase(),
        colour: faker.helpers.arrayElement(['White', 'Black', 'Silver', 'Grey', 'Red', 'Blue']),
      },
    });
    const list = vehiclesByCustomer.get(customerId) ?? [];
    list.push({ id: v.id, label: `${year} ${make} ${model}`, vin });
    vehiclesByCustomer.set(customerId, list);
  }

  // ───── jobs (100)
  type Plan = { day: number; locationId: string; customer: (typeof customers)[number]; status: JobStatus };
  const plans: Plan[] = [];
  for (let i = 0; i < 100; i++) {
    // Fleets and dealers bring more volume than walk-ins: half of all jobs.
    const customer = faker.helpers.arrayElement(customers.filter((c) => c.type === (faker.datatype.boolean() ? 'BUSINESS' : 'RETAIL')));
    const locationId = faker.number.int(100) < 80 ? customer.homeLocation : faker.helpers.arrayElement([nisku.id, leduc.id]);
    // Busy around today (what the calendar shows first), thinner history further back.
    let day = faker.number.int(99) < 60 ? faker.number.int({ min: -10, max: 14 }) : faker.number.int({ min: -75, max: -11 });
    // The shop is closed on Sundays.
    if (new Date(Date.UTC(todayParts.y, todayParts.m, todayParts.d + day)).getUTCDay() === 0) day += 1;
    let status: JobStatus;
    const r = faker.number.int(99);
    if (day > 0) status = r < 20 ? 'QUOTE' : 'SCHEDULED';
    else if (day === 0) status = faker.helpers.arrayElement(['SCHEDULED', 'IN_PROGRESS', 'COMPLETED'] as const);
    else if (r < 5) status = 'CANCELLED';
    else if (r < 10) status = 'QUOTE';
    else if (customer.type === 'RETAIL') status = r < 15 && day > -7 ? 'COMPLETED' : 'PAID';
    else if (day < -10) status = r < 75 ? 'PAID' : 'INVOICED';
    else status = r < 20 ? 'COMPLETED' : r < 60 ? 'INVOICED' : 'PAID';
    plans.push({ day, locationId, customer, status });
  }
  plans.sort((a, b) => a.day - b.day);
  // Today's jobs can be booked for later today. Their start and finish (and the stock they use)
  // must not be dated after the seed runs, or they sort above anything done afterwards.
  const seededAt = new Date();
  const notLater = (d: Date) => (d > seededAt ? seededAt : d);

  const techFor = (locationId: string) =>
    locationId === nisku.id ? faker.helpers.arrayElement([tech1.id, tech1.id, manager.id]) : tech2.id;
  const FLOW: JobStatus[] = ['QUOTE', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'INVOICED', 'PAID'];

  let jobNumber = 0;
  let invoiceNumber = 0;
  const unpaidBusinessInvoices: { id: string; customerId: string; locationId: string; total: number; day: number }[] = [];

  for (const plan of plans) {
    const vehicles = vehiclesByCustomer.get(plan.customer.id)!;
    const vehicle = faker.helpers.arrayElement(vehicles);
    const main = faker.helpers.weightedArrayElement([
      { weight: 40, value: 'WS-STD' },
      { weight: 10, value: 'WS-HUD' },
      { weight: 12, value: 'WS-SENSOR' },
      { weight: 20, value: 'CHIP-1' },
      { weight: 6, value: 'DOOR-GLASS' },
      { weight: 5, value: 'BACK-GLASS' },
      { weight: 4, value: 'CRACK-6' },
      { weight: 3, value: 'MIRROR' },
    ]);
    const lineItems: { item: (typeof services)[number]; qty: number }[] = [{ item: serviceByCode.get(main)!, qty: 1 }];
    if (main === 'CHIP-1' && faker.datatype.boolean()) lineItems.push({ item: serviceByCode.get('CHIP-ADD')!, qty: faker.number.int({ min: 1, max: 3 }) });
    if (main.startsWith('WS')) {
      lineItems.push({ item: faker.helpers.arrayElement(parts.slice(0, 6)), qty: 1 });
      lineItems.push({ item: parts.find((p) => p.code === 'GD-URE-5001')!, qty: 1 });
      if (faker.number.int(99) < 45) lineItems.push({ item: serviceByCode.get(faker.helpers.arrayElement(['ADAS-STATIC', 'ADAS-DYNAMIC']))!, qty: 1 });
      lineItems.push({ item: serviceByCode.get('DISPOSAL')!, qty: 1 });
    }
    if (main === 'DOOR-GLASS') lineItems.push({ item: parts.find((p) => p.code === 'GD-DG-2001')!, qty: 1 }, { item: serviceByCode.get('CLEANUP')!, qty: 1 });
    if (main === 'BACK-GLASS') lineItems.push({ item: parts.find((p) => p.code === 'GD-BG-3001')!, qty: 1 });

    const lines = lineItems.map((l, i) => {
      const unitPriceCents = l.item.kind === 'SERVICE' ? priceFor(l.item, plan.customer.tierId) : l.item.defaultPriceCents;
      const amounts = calculateLine({ quantity: l.qty, unitPriceCents, taxable: l.item.taxable, taxRateBps: GST_BPS });
      return {
        sortOrder: i,
        catalogItemId: l.item.id,
        kind: l.item.kind,
        code: l.item.code,
        description: l.item.name,
        quantity: new Prisma.Decimal(l.qty),
        unitPriceCents,
        taxable: l.item.taxable,
        taxCode: l.item.taxable ? 'GST' : null,
        taxRateBps: l.item.taxable ? GST_BPS : 0,
        ...amounts,
      };
    });
    const totals = sumLines(lines);

    const hour = faker.number.int({ min: 9, max: 14 });
    const start = localTime(plan.day, hour, faker.helpers.arrayElement([0, 30]));
    const durationH = main.startsWith('WS') || main === 'BACK-GLASS' ? 2 : 1;
    const end = new Date(start.getTime() + durationH * 3_600_000);
    const createdAt = localTime(plan.day - faker.number.int({ min: 1, max: 10 }), 9);
    const scheduled = plan.status !== 'QUOTE' || faker.datatype.boolean();
    const reached = plan.status === 'CANCELLED' ? 2 : FLOW.indexOf(plan.status) + 1;
    const history: { fromStatus: JobStatus | null; toStatus: JobStatus; changedAt: Date }[] = [];
    for (let i = 0; i < reached; i++) {
      history.push({ fromStatus: i === 0 ? null : FLOW[i - 1]!, toStatus: FLOW[i]!, changedAt: i < 2 ? createdAt : notLater(start) });
    }
    if (plan.status === 'CANCELLED') history.push({ fromStatus: 'SCHEDULED', toStatus: 'CANCELLED', changedAt: localTime(plan.day - 1, 11) });

    const done = ['COMPLETED', 'INVOICED', 'PAID'].includes(plan.status);
    const job = await prisma.job.create({
      data: {
        number: ++jobNumber,
        locationId: plan.locationId,
        customerId: plan.customer.id,
        vehicleId: vehicle.id,
        status: plan.status,
        priceTierId: plan.customer.tierId,
        poNumber: plan.customer.poRequired ? `PO-${faker.string.numeric(6)}` : null,
        customerGstNumber: plan.customer.gst,
        scheduledStart: scheduled ? start : null,
        scheduledEnd: scheduled ? end : null,
        isDropOff: faker.number.int(99) < 30,
        assignedUserId: plan.status === 'QUOTE' ? null : techFor(plan.locationId),
        ...totals,
        quoteExpiresAt: plan.status === 'QUOTE' ? localTime(plan.day + 30, 17) : null,
        startedAt: ['IN_PROGRESS', 'COMPLETED', 'INVOICED', 'PAID'].includes(plan.status) ? notLater(start) : null,
        completedAt: done ? notLater(end) : null,
        cancelledAt: plan.status === 'CANCELLED' ? localTime(plan.day - 1, 11) : null,
        cancelReason: plan.status === 'CANCELLED' ? 'Customer rescheduled with insurer' : null,
        createdById: plan.locationId === nisku.id ? manager.id : owner.id,
        createdAt,
        lines: { create: lines },
        statusChanges: {
          create: history.map((h) => ({ ...h, changedById: plan.locationId === nisku.id ? manager.id : owner.id })),
        },
        notes:
          faker.number.int(99) < 35
            ? { create: [{ authorId: techFor(plan.locationId), body: faker.helpers.arrayElement(['Customer will wait in lobby.', 'Old moulding brittle, replaced.', 'Calibration completed, printout in file.', 'Chip near edge, advised replacement if it spreads.', 'Dealer stock unit, keys at front desk.']), createdAt: start }] }
            : undefined,
      },
    });

    if (plan.status === 'INVOICED' || plan.status === 'PAID') {
      const terms = plan.customer.terms ?? 0;
      const invoice = await prisma.invoice.create({
        data: {
          number: ++invoiceNumber,
          locationId: plan.locationId,
          jobId: job.id,
          customerId: plan.customer.id,
          status: plan.status === 'PAID' ? 'PAID' : 'ISSUED',
          issueDate: localDate(plan.day),
          dueDate: localDate(plan.day + terms),
          poNumber: job.poNumber,
          customerGstNumber: plan.customer.gst,
          businessGstNumber: '123456789 RT0001',
          billToName: plan.customer.name,
          billToAddress: plan.customer.address,
          billToEmail: plan.customer.email,
          vehicleDescription: vehicle.label,
          vin: vehicle.vin,
          disclaimerText: DISCLAIMER,
          ...totals,
          amountPaidCents: 0,
          createdById: job.createdById,
          createdAt: end,
          lines: { create: lines.map(({ catalogItemId: _c, ...l }) => l) },
        },
      });
      if (plan.status === 'PAID' && plan.customer.type === 'RETAIL') {
        const method = faker.helpers.arrayElement<PaymentMethod>(['DEBIT', 'CREDIT_CARD', 'CREDIT_CARD', 'CASH', 'E_TRANSFER']);
        await prisma.payment.create({
          data: {
            locationId: plan.locationId,
            customerId: plan.customer.id,
            method,
            amountCents: totals.totalCents,
            receivedAt: end,
            recordedById: plan.locationId === nisku.id ? manager.id : owner.id,
            allocations: { create: [{ invoiceId: invoice.id, amountCents: totals.totalCents }] },
          },
        });
        await prisma.invoice.update({ where: { id: invoice.id }, data: { amountPaidCents: totals.totalCents } });
      } else if (plan.status === 'PAID') {
        unpaidBusinessInvoices.push({ id: invoice.id, customerId: plan.customer.id, locationId: plan.locationId, total: totals.totalCents, day: plan.day });
      }
    }
  }

  // Business accounts: one cheque/e-transfer per customer and location pays many invoices.
  const groups = new Map<string, typeof unpaidBusinessInvoices>();
  for (const inv of unpaidBusinessInvoices) {
    const key = `${inv.customerId}|${inv.locationId}`;
    groups.set(key, [...(groups.get(key) ?? []), inv]);
  }
  let multiPayments = 0;
  for (const invoices of groups.values()) {
    const first = invoices[0]!;
    const amount = invoices.reduce((s, i) => s + i.total, 0);
    const lastDay = Math.max(...invoices.map((i) => i.day));
    await prisma.payment.create({
      data: {
        locationId: first.locationId,
        customerId: first.customerId,
        method: faker.helpers.arrayElement<PaymentMethod>(['CHEQUE', 'E_TRANSFER']),
        amountCents: amount,
        receivedAt: localTime(Math.min(lastDay + 14, 0), 10),
        reference: `CHQ ${faker.string.numeric(6)}`,
        recordedById: owner.id,
        allocations: { create: invoices.map((i) => ({ invoiceId: i.id, amountCents: i.total })) },
      },
    });
    for (const i of invoices) await prisma.invoice.update({ where: { id: i.id }, data: { amountPaidCents: i.total } });
    if (invoices.length > 1) multiPayments++;
  }

  await prisma.numberSequence.createMany({
    data: [
      { key: 'job', nextValue: jobNumber + 1 },
      { key: 'invoice', nextValue: invoiceNumber + 1 },
      { key: 'stock_count', nextValue: 1 },
      { key: 'stock_transfer', nextValue: 1 },
      { key: 'purchase_order', nextValue: 1 },
    ],
  });

  // Stock: an opening count 90 days ago at about 55% of the price, a low-stock level, then the
  // parts used by every finished job, written the same way the app writes them.
  const cost = new Map(parts.map((p) => [p.id, Math.round(p.defaultPriceCents * 0.55)]));
  const opened = new Date(Date.now() - 90 * 86_400_000);
  for (const location of [nisku, leduc]) {
    for (const p of parts) {
      const glass = p.code.includes('-WS-') || p.code.includes('-DG-') || p.code.includes('-BG-');
      const quantity = glass ? faker.number.int({ min: 2, max: 8 }) : faker.number.int({ min: 15, max: 40 });
      await prisma.stockMovement.create({
        data: {
          locationId: location.id,
          itemId: p.id,
          type: 'ADJUSTMENT',
          reason: 'OPENING',
          quantity,
          valueCents: quantity * cost.get(p.id)!,
          note: 'Opening count',
          createdById: owner.id,
          createdAt: opened,
        },
      });
      await prisma.stockSetting.create({ data: { locationId: location.id, itemId: p.id, minQuantity: glass ? 2 : 10 } });
    }
  }
  const finished = await prisma.job.findMany({
    where: { status: { in: ['COMPLETED', 'INVOICED', 'PAID'] } },
    select: { id: true, number: true, locationId: true, completedAt: true, lines: { where: { catalogItem: { trackInventory: true } } } },
    orderBy: { completedAt: 'asc' },
  });
  for (const j of finished) {
    for (const l of j.lines) {
      await prisma.stockMovement.create({
        data: {
          locationId: j.locationId,
          itemId: l.catalogItemId!,
          type: 'JOB',
          quantity: l.quantity.negated(),
          valueCents: -Math.round(Number(l.quantity) * cost.get(l.catalogItemId!)!),
          jobId: j.id,
          note: `Job #${j.number}`,
          createdById: owner.id,
          createdAt: j.completedAt ?? new Date(),
        },
      });
    }
  }

  // A supplier delivery tops up whatever the jobs ran down to its low-stock level, so part
  // histories show stock arriving as well as going out. Leduc's consumables are left as they are,
  // so the low-stock list has something on it.
  const openDay = (days: number) => {
    let d = days;
    while (new Date(Date.UTC(todayParts.y, todayParts.m, todayParts.d + d)).getUTCDay() === 0) d -= 1;
    return d;
  };
  const deliveredAt = localTime(openDay(-12), 10, 15);
  const glassPart = (code: string) => code.includes('-WS-') || code.includes('-DG-') || code.includes('-BG-');
  const levels = await prisma.stockMovement.groupBy({ by: ['locationId', 'itemId'], _sum: { quantity: true } });
  for (const l of levels) {
    const part = parts.find((p) => p.id === l.itemId)!;
    const glass = glassPart(part.code);
    if (!glass && l.locationId === leduc.id) continue;
    const onHand = Number(l._sum.quantity ?? 0);
    const target = glass ? 6 : 30;
    if (onHand > (glass ? 2 : 10)) continue;
    const quantity = target - onHand;
    await prisma.stockMovement.create({
      data: {
        locationId: l.locationId,
        itemId: l.itemId,
        type: 'ADJUSTMENT',
        reason: 'RECEIVED',
        quantity,
        valueCents: quantity * Math.round(cost.get(l.itemId)! * 1.04),
        note: 'Supplier delivery',
        createdById: owner.id,
        createdAt: deliveredAt,
      },
    });
  }

  // One transfer: Leduc borrowed two windshields from Nisku, valued at Nisku's average cost,
  // written the same way the app writes one.
  const moved = parts.find((p) => p.code === 'GD-WS-1001')!;
  const from = await prisma.stockMovement.aggregate({ where: { locationId: nisku.id, itemId: moved.id }, _sum: { quantity: true, valueCents: true } });
  const fromQty = Number(from._sum.quantity ?? 0);
  if (fromQty >= 2) {
    const movedAt = localTime(openDay(-2), 11, 20);
    const valueCents = Math.round(((from._sum.valueCents ?? 0) * 2) / fromQty);
    const transfer = await prisma.stockTransfer.create({
      data: { number: 1, fromLocationId: nisku.id, toLocationId: leduc.id, note: 'Leduc short for a fleet job', createdById: owner.id, createdAt: movedAt },
    });
    const base = { itemId: moved.id, type: 'TRANSFER' as const, transferId: transfer.id, note: 'Transfer #1', createdById: owner.id, createdAt: movedAt };
    await prisma.stockMovement.create({ data: { ...base, locationId: nisku.id, quantity: -2, valueCents: -valueCents } });
    await prisma.stockMovement.create({ data: { ...base, locationId: leduc.id, quantity: 2, valueCents } });
    await prisma.stockTransferLine.create({ data: { transferId: transfer.id, itemId: moved.id, quantity: 2, valueCents } });
    await prisma.numberSequence.update({ where: { key: 'stock_transfer' }, data: { nextValue: 2 } });
  }

  // Ordering: two suppliers, one order waiting for delivery at Nisku (one line for a booked job)
  // and a draft at Leduc. Nothing has arrived on either, so stock is unchanged.
  const glassSupplier = await prisma.supplier.create({
    data: { name: 'Prairie Glass Distributors', contactName: 'Order desk', phone: '780-555-0141', email: 'orders@prairieglass.example', accountNumber: 'PAG-2231' },
  });
  const supplySupplier = await prisma.supplier.create({
    data: { name: 'Northline Auto Glass Supply', phone: '780-555-0177', notes: 'Same-day delivery if ordered before 10 AM.' },
  });
  const partByCode = new Map(parts.map((p) => [p.code, p]));
  const part = (code: string) => partByCode.get(code)!;
  const supplierCode = (code: string) => `PGD-${code.slice(3)}`;
  for (const code of ['GD-WS-1002', 'GD-WS-1003', 'GD-BG-3001']) {
    await prisma.supplierPart.create({ data: { supplierId: glassSupplier.id, itemId: part(code).id, supplierCode: supplierCode(code) } });
  }
  const bookedJob = await prisma.job.findFirst({ where: { locationId: nisku.id, status: 'SCHEDULED', deletedAt: null }, orderBy: { scheduledStart: 'asc' } });
  const orderedAt = localTime(openDay(-1), 9, 40);
  await prisma.purchaseOrder.create({
    data: {
      number: 1,
      locationId: nisku.id,
      supplierId: glassSupplier.id,
      status: 'ORDERED',
      supplierReference: 'SO-48817',
      expectedDate: new Date(Date.UTC(todayParts.y, todayParts.m, todayParts.d + 2)),
      orderedAt,
      orderedById: manager.id,
      createdById: manager.id,
      createdAt: orderedAt,
      lines: {
        create: [
          { sortOrder: 0, itemId: part('GD-WS-1002').id, supplierCode: supplierCode('GD-WS-1002'), quantity: 2, unitCostCents: cost.get(part('GD-WS-1002').id)!, jobId: bookedJob?.id ?? null },
          { sortOrder: 1, itemId: part('GD-WS-1003').id, supplierCode: supplierCode('GD-WS-1003'), quantity: 3, unitCostCents: cost.get(part('GD-WS-1003').id)! },
        ],
      },
    },
  });
  await prisma.purchaseOrder.create({
    data: {
      number: 2,
      locationId: leduc.id,
      supplierId: supplySupplier.id,
      status: 'DRAFT',
      note: 'Add primer if they have it',
      createdById: owner.id,
      lines: {
        create: [
          { sortOrder: 0, itemId: part('GD-URE-5001').id, quantity: 10, unitCostCents: cost.get(part('GD-URE-5001').id)! },
          { sortOrder: 1, itemId: part('GD-CLIP-6001').id, quantity: 20, unitCostCents: cost.get(part('GD-CLIP-6001').id)! },
        ],
      },
    },
  });
  await prisma.numberSequence.update({ where: { key: 'purchase_order' }, data: { nextValue: 3 } });

  const counts = {
    stockMovements: await prisma.stockMovement.count(),
    locations: await prisma.location.count(),
    users: await prisma.user.count(),
    customers: await prisma.customer.count(),
    vehicles: await prisma.vehicle.count(),
    services: await prisma.catalogItem.count({ where: { kind: 'SERVICE' } }),
    parts: await prisma.catalogItem.count({ where: { kind: 'PART' } }),
    jobs: await prisma.job.count(),
    invoices: await prisma.invoice.count(),
    payments: await prisma.payment.count(),
    multiInvoicePayments: multiPayments,
    purchaseOrders: await prisma.purchaseOrder.count(),
  };
  console.info('Seed complete:', counts);
  console.info(`Log in with owner@example.com / ${PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
