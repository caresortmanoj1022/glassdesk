import { randomBytes } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { resetEnvCache } from '../src/config/env';
import type { PrismaService } from '../src/prisma/prisma.service';
import { QuickBooksHttp } from '../src/quickbooks/quickbooks.client';
import { QuickBooksSyncService } from '../src/quickbooks/quickbooks.sync';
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

type Rec = Record<string, unknown> & { Id: string; SyncToken: string };

/** A small QuickBooks company: keeps what is posted and answers simple queries about it. */
class FakeQuickBooks {
  store: Record<string, Rec[]> = {
    Customer: [],
    Item: [],
    Invoice: [],
    Payment: [],
    Vendor: [],
    Bill: [],
    Account: [
      { Id: '79', SyncToken: '0', Name: 'Services', AccountType: 'Income' },
      { Id: '80', SyncToken: '0', Name: 'Sales of Product Income', AccountType: 'Income' },
      { Id: '90', SyncToken: '0', Name: 'Cost of Goods Sold', AccountType: 'Cost of Goods Sold' },
      { Id: '91', SyncToken: '0', Name: 'Supplies', AccountType: 'Expense' },
    ],
    TaxCode: [
      { Id: '4', SyncToken: '0', Name: 'GST', Active: true },
      { Id: '6', SyncToken: '0', Name: 'Exempt', Active: true },
    ],
  };
  posts: { entity: string; operation: string | null; body: Record<string, unknown> }[] = [];
  /** Adds this much to every invoice total, to imitate QuickBooks rounding tax differently. */
  totalSkew = 0;
  private next = 100;

  fetch: typeof fetch = async (input, init) => {
    const url = new URL(String(input));
    const json = (status: number, data: unknown) =>
      new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });
    if (url.pathname.includes('/oauth2/v1/tokens/bearer')) {
      return json(200, { access_token: 'access', refresh_token: 'refresh', expires_in: 3600, x_refresh_token_expires_in: 8_726_400 });
    }
    if (url.pathname.includes('/tokens/revoke')) return new Response('', { status: 200 });
    const path = url.pathname.split('/').slice(4); // after /v3/company/{realm}
    const [kind, id] = path;
    if (kind === 'companyinfo') return json(200, { CompanyInfo: { CompanyName: 'Sandbox Glass Co' } });
    if (kind === 'query') return json(200, { QueryResponse: this.query(url.searchParams.get('query')!) });
    const entity = kind!.charAt(0).toUpperCase() + kind!.slice(1);
    if (init?.method === 'GET') {
      const found = this.store[entity]!.find((r) => r.Id === id);
      return found ? json(200, { [entity]: found }) : json(400, { Fault: { Error: [{ Message: 'Object Not Found', code: '610' }] } });
    }
    const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
    const include = url.searchParams.get('include');
    const operation = url.searchParams.get('operation') && `${url.searchParams.get('operation')}${include ? `&include=${include}` : ''}`;
    this.posts.push({ entity, operation, body });
    return this.write(entity, operation, body, json);
  };

  private write(entity: string, operation: string | null, body: Record<string, unknown>, json: (s: number, d: unknown) => Response) {
    const list = this.store[entity]!;
    if (body.Id) {
      const current = list.find((r) => r.Id === body.Id)!;
      if (current.SyncToken !== body.SyncToken) {
        return json(400, { Fault: { Error: [{ Message: 'Stale Object Error', code: '5010' }] } });
      }
      const updated: Rec = {
        ...(body.sparse ? current : {}),
        ...body,
        Id: current.Id,
        SyncToken: String(Number(current.SyncToken) + 1),
        ...(operation === 'void' || operation === 'update&include=void' ? { voided: true } : {}),
      };
      list.splice(list.indexOf(current), 1, updated);
      return json(200, { [entity]: updated });
    }
    const nameField = entity === 'Customer' || entity === 'Vendor' ? 'DisplayName' : entity === 'Item' ? 'Name' : null;
    if (nameField) {
      // Customer and vendor names share one list in QuickBooks.
      const others = entity === 'Customer' ? this.store.Vendor! : entity === 'Vendor' ? this.store.Customer! : [];
      const names = [...list, ...others].map((r) => r[nameField] ?? r.DisplayName);
      if (names.includes(body[nameField])) {
        return json(400, { Fault: { Error: [{ Message: 'Duplicate Name Exists Error', code: '6240' }] } });
      }
    }
    const rec: Rec = { ...body, Id: String(this.next++), SyncToken: '0' };
    if (entity === 'Invoice') {
      const lines = body.Line as { Amount: number; SalesItemLineDetail: { TaxCodeRef: { value: string } } }[];
      const sub = lines.reduce((s, l) => s + l.Amount, 0);
      const tax = lines.reduce((s, l) => s + (l.SalesItemLineDetail.TaxCodeRef.value === '4' ? Math.round(l.Amount * 5) / 100 : 0), 0);
      rec.TotalAmt = Math.round((sub + tax + this.totalSkew) * 100) / 100;
    }
    if (entity === 'Bill') {
      const lines = body.Line as { Amount: number; AccountBasedExpenseLineDetail: { TaxCodeRef: { value: string } } }[];
      const sub = lines.reduce((s, l) => s + l.Amount, 0);
      const tax = lines.reduce((s, l) => s + (l.AccountBasedExpenseLineDetail.TaxCodeRef.value === '4' ? Math.round(l.Amount * 5) / 100 : 0), 0);
      rec.TotalAmt = Math.round((sub + tax) * 100) / 100;
    }
    list.push(rec);
    return json(200, { [entity]: rec });
  }

  private query(sql: string): Record<string, Rec[]> {
    const entity = /from (\w+)/i.exec(sql)![1]!;
    const conditions = [...sql.matchAll(/(\w+) = '((?:\\'|[^'])*)'/g)].map((m) => [m[1]!, m[2]!.replace(/\\'/g, "'")] as const);
    const rows = this.store[entity]!.filter((r) =>
      conditions.every(([field, value]) =>
        field.endsWith('Ref') ? (r[field] as { value: string } | undefined)?.value === value : String(r[field]) === value,
      ),
    );
    return { [entity]: rows };
  }

  all(entity: string) {
    return this.store[entity]!;
  }
}

let app: INestApplication;
let prisma: PrismaService;
let fx: Fixtures;
let qbo: FakeQuickBooks;
let owner: Client;
let manager: Client;
let windshield: string;
let business: string;
let retail: string;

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
  qbo = new FakeQuickBooks();
  app.get(QuickBooksHttp).fetch = qbo.fetch;
  const db = prisma.system;
  windshield = (await db.catalogItem.create({ data: { kind: 'SERVICE', code: 'WS-STD', name: 'Windshield replacement', defaultPriceCents: 38900 } })).id;
  business = (
    await db.customer.create({
      data: {
        type: 'BUSINESS',
        displayName: 'Northside Motors',
        companyName: 'Northside Motors Ltd',
        email: 'ap@northside.test',
        addressLine1: '100 Main St',
        city: 'Nisku',
        province: 'AB',
        postalCode: 'T9E 0A1',
        paymentTermsDays: 30,
        vehicles: { create: [{ year: 2021, make: 'Toyota', model: 'RAV4', vin: '2T3W1RFV8MW000001' }] },
      },
    })
  ).id;
  retail = (
    await db.customer.create({
      data: { type: 'RETAIL', displayName: 'Sam Rivera', firstName: 'Sam', lastName: 'Rivera', vehicles: { create: [{ year: 2018, make: 'Ford', model: 'F-150' }] } },
    })
  ).id;
  owner = await loginAs(app, EMAILS.owner);
  manager = await loginAs(app, EMAILS.managerA);
});
afterAll(async () => {
  await app.close();
  for (const [k, v] of Object.entries(saved)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  resetEnvCache();
});

async function connect(locationId: string | null = null, realmId = '9130'): Promise<void> {
  const res = await owner.post('/quickbooks/connect', { locationId });
  expect(res.status, JSON.stringify(res.body)).toBe(200);
  const state = new URL(res.body.url).searchParams.get('state')!;
  const back = await owner.get(`/quickbooks/callback?${new URLSearchParams({ code: 'good', state, realmId })}`);
  expect(back.headers.location).toBe('/settings/quickbooks?connected=1');
}

/** Invoices a completed job for this customer at location A; returns the invoice. */
async function invoice(customerId = business, lines = [{ catalogItemId: windshield, quantity: 1 }]) {
  const vehicle = await prisma.system.vehicle.findFirstOrThrow({ where: { customerId } });
  const job = await manager.post('/jobs', { customerId, vehicleId: vehicle.id, poNumber: 'PO-77', lines });
  expect(job.status, JSON.stringify(job.body)).toBe(201);
  await prisma.system.job.update({ where: { id: job.body.id }, data: { status: 'COMPLETED' } });
  const inv = await manager.post(`/jobs/${job.body.id}/invoice`, {});
  expect(inv.status, JSON.stringify(inv.body)).toBe(201);
  return inv.body as { id: string; number: number; totalCents: number };
}

const rows = (where: Record<string, unknown> = {}) =>
  prisma.system.quickBooksSync.findMany({ where, orderBy: { createdAt: 'asc' } });
const run = (id: string) => app.get(QuickBooksSyncService).process(id);
const sendAll = async () => {
  for (const r of await rows({ status: 'PENDING' })) await run(r.id);
};

describe('sending to QuickBooks', () => {
  it('queues nothing until QuickBooks is connected, then only from the start date', async () => {
    await invoice();
    expect(await rows()).toHaveLength(0);

    await connect();
    const settings = await prisma.system.businessSettings.findUniqueOrThrow({ where: { id: 1 } });
    expect(settings.quickbooksStartDate).not.toBeNull();

    const inv = await invoice();
    expect(await rows()).toEqual([
      expect.objectContaining({ entityType: 'Invoice', entityId: inv.id, action: 'send', status: 'PENDING', locationId: fx.locA, realmId: '9130' }),
    ]);

    const tomorrow = new Date(Date.now() + 2 * 86_400_000).toISOString().slice(0, 10);
    expect((await owner.put('/quickbooks/preferences', { startDate: tomorrow })).status).toBe(200);
    await invoice();
    expect(await rows()).toHaveLength(1);
  });

  it('sends an invoice with its customer, item, tax code and shop, once', async () => {
    await connect();
    const shop = await prisma.system.location.update({ where: { id: fx.locA }, data: { quickbooksLocationId: '2', quickbooksLocationName: 'Nisku' } });
    const inv = await invoice();
    const [row] = await rows();
    await run(row!.id);
    await run(row!.id);

    const [customer] = qbo.all('Customer');
    expect(qbo.all('Customer')).toHaveLength(1);
    expect(customer).toMatchObject({
      DisplayName: 'Northside Motors',
      CompanyName: 'Northside Motors Ltd',
      PrimaryEmailAddr: { Address: 'ap@northside.test' },
      BillAddr: { Line1: '100 Main St', City: 'Nisku', CountrySubDivisionCode: 'AB', PostalCode: 'T9E 0A1', Country: 'CA' },
    });
    expect(qbo.all('Item')).toEqual([
      expect.objectContaining({ Name: 'Windshield replacement', Sku: 'WS-STD', Type: 'Service', IncomeAccountRef: { value: '80' } }),
    ]);
    expect(qbo.all('Invoice')).toHaveLength(1);
    const [sent] = qbo.all('Invoice');
    expect(sent).toMatchObject({
      DocNumber: String(inv.number),
      CustomerRef: { value: customer!.Id },
      DepartmentRef: { value: shop.quickbooksLocationId },
      GlobalTaxCalculation: 'TaxExcluded',
      TotalAmt: inv.totalCents / 100,
    });
    expect((sent!.Line as { SalesItemLineDetail: unknown }[])[0]!.SalesItemLineDetail).toMatchObject({
      Qty: 1,
      UnitPrice: 389,
      TaxCodeRef: { value: '4' },
    });
    expect((sent!.CustomerMemo as { value: string }).value).toContain('PO PO-77');

    const after = await prisma.system.quickBooksSync.findUniqueOrThrow({ where: { id: row!.id } });
    expect(after).toMatchObject({ status: 'SENT', qboId: sent!.Id, warning: null, lastError: null });
    const conn = await prisma.system.quickBooksConnection.findFirstOrThrow();
    expect(conn).toMatchObject({ incomeAccountId: '80', taxCodeMap: { GST: '4' } });

    // A second invoice reuses the customer and the item.
    await invoice();
    await sendAll();
    expect(qbo.all('Customer')).toHaveLength(1);
    expect(qbo.all('Item')).toHaveLength(1);
    expect(qbo.all('Invoice')).toHaveLength(2);
  });

  it('links a customer that already exists in QuickBooks instead of copying it', async () => {
    await connect();
    qbo.all('Customer').push({ Id: '7', SyncToken: '3', DisplayName: 'Northside Motors' });
    await invoice();
    await sendAll();
    expect(qbo.all('Customer')).toHaveLength(1);
    expect(qbo.all('Invoice')[0]!.CustomerRef).toEqual({ value: '7' });
  });

  it('puts walk-ins under one customer when the owner chooses that', async () => {
    await connect();
    expect((await owner.put('/quickbooks/preferences', { walkIns: 'GROUPED' })).body.walkIns).toBe('GROUPED');
    await invoice(retail);
    await invoice(retail);
    await sendAll();
    expect(qbo.all('Customer').map((c) => c.DisplayName)).toEqual(['Walk-in customers']);
    expect((qbo.all('Invoice')[0]!.CustomerMemo as { value: string }).value).toContain('Sam Rivera');
  });

  it('sends a payment after its invoice and links them; voids follow', async () => {
    await connect();
    const inv = await invoice();
    const pay = await manager.post('/payments', {
      customerId: business,
      method: 'CHEQUE',
      amountCents: inv.totalCents,
      reference: '1001',
      allocations: [{ invoiceId: inv.id, amountCents: inv.totalCents }],
    });
    expect(pay.status, JSON.stringify(pay.body)).toBe(201);
    const [invRow, payRow] = await rows();
    expect(payRow).toMatchObject({ entityType: 'Payment', action: 'send' });

    // The payment can't go before its invoice: it waits and says why.
    await expect(run(payRow!.id)).rejects.toThrow(/Waiting for invoice/);
    expect(await prisma.system.quickBooksSync.findUniqueOrThrow({ where: { id: payRow!.id } })).toMatchObject({
      status: 'FAILED',
      lastError: `Waiting for invoice #${inv.number} to reach QuickBooks.`,
    });

    await run(invRow!.id);
    await run(payRow!.id);
    const [payment] = qbo.all('Payment');
    expect(payment).toMatchObject({
      TotalAmt: inv.totalCents / 100,
      PaymentRefNum: '1001',
      Line: [{ Amount: inv.totalCents / 100, LinkedTxn: [{ TxnId: qbo.all('Invoice')[0]!.Id, TxnType: 'Invoice' }] }],
    });

    expect((await manager.post(`/payments/${pay.body.id}/void`, { reason: 'Cheque bounced' })).status).toBe(200);
    expect((await manager.post(`/invoices/${inv.id}/void`, { reason: 'Wrong customer' })).status).toBe(200);
    await sendAll();
    expect(qbo.posts.filter((p) => p.operation).map((p) => [p.entity, p.operation])).toEqual([
      ['Payment', 'update&include=void'],
      ['Invoice', 'void'],
    ]);
    expect(qbo.all('Payment')[0]!.voided).toBe(true);
    expect(qbo.all('Invoice')[0]!.voided).toBe(true);
  });

  it('skips a void when the invoice never reached QuickBooks', async () => {
    const inv = await invoice();
    await connect();
    expect((await manager.post(`/invoices/${inv.id}/void`, { reason: 'Mistake' })).status).toBe(200);
    expect(await rows()).toHaveLength(0);
  });

  it('stops on a QuickBooks setup problem until someone retries', async () => {
    await connect();
    qbo.store.TaxCode = [{ Id: '6', SyncToken: '0', Name: 'Exempt', Active: true }];
    await invoice();
    const [row] = await rows();
    await run(row!.id); // not thrown: retrying on its own would not help
    expect(await prisma.system.quickBooksSync.findUniqueOrThrow({ where: { id: row!.id } })).toMatchObject({
      status: 'FAILED',
      lastError: expect.stringContaining('no tax code named "GST"'),
    });
    expect((await owner.get('/quickbooks')).body).toMatchObject({ failed: 1, pending: 0 });

    qbo.store.TaxCode.push({ Id: '4', SyncToken: '0', Name: 'GST', Active: true });
    expect((await manager.post(`/quickbooks/syncs/${row!.id}/retry`)).status).toBe(403);
    expect((await owner.post(`/quickbooks/syncs/${row!.id}/retry`)).status).toBe(204);
    expect((await owner.post(`/quickbooks/syncs/${row!.id}/retry`)).status).toBe(409);
    await run(row!.id);
    expect(await prisma.system.quickBooksSync.findUniqueOrThrow({ where: { id: row!.id } })).toMatchObject({ status: 'SENT' });
    expect(await prisma.system.auditLog.count({ where: { entityType: 'QuickBooksSync', action: 'retry' } })).toBe(1);
  });

  it('warns when QuickBooks works out a different total', async () => {
    await connect();
    qbo.totalSkew = 0.01;
    await invoice();
    await sendAll();
    const [row] = await rows();
    expect(row).toMatchObject({ status: 'SENT', warning: expect.stringContaining('Check the tax in QuickBooks') });
  });

  it('with a company per shop, sends only what belongs to a connected shop', async () => {
    await owner.put('/quickbooks/mode', { mode: 'PER_LOCATION' });
    await connect(fx.locB, 'realm-leduc');
    await invoice(); // location A: not connected
    expect(await rows()).toHaveLength(0);
  });

  it('lists the log for the owner, newest first, with links', async () => {
    await connect();
    const first = await invoice();
    const second = await invoice();
    const page = await owner.get('/quickbooks/syncs?limit=1');
    expect(page.status).toBe(200);
    expect(page.body.items).toEqual([
      expect.objectContaining({ label: `Invoice #${second.number} · Northside Motors`, status: 'PENDING', link: `/invoices/${second.id}` }),
    ]);
    const next = await owner.get(`/quickbooks/syncs?limit=1&cursor=${page.body.nextCursor}`);
    expect(next.body.items[0].entityId).toBe(first.id);
    expect(next.body.nextCursor).toBeNull();
    expect((await manager.get('/quickbooks/syncs')).status).toBe(403);
  });
});

describe('choosing the income account and tax codes', () => {
  const accounting = async () => {
    const conn = await prisma.system.quickBooksConnection.findFirstOrThrow();
    return { id: conn.id, url: `/quickbooks/connections/${conn.id}/accounting` };
  };

  it('shows QuickBooks’ lists with the automatic picks until the owner saves', async () => {
    await connect();
    const { url } = await accounting();
    expect((await manager.get(url)).status).toBe(403);
    const res = await owner.get(url);
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    expect(res.body).toMatchObject({
      incomeAccounts: [
        { id: '80', name: 'Sales of Product Income' },
        { id: '79', name: 'Services' },
      ],
      taxCodes: [
        { id: '6', name: 'Exempt' },
        { id: '4', name: 'GST' },
      ],
      expenseAccounts: [
        { id: '90', name: 'Cost of Goods Sold' },
        { id: '91', name: 'Supplies' },
      ],
      incomeAccountId: '80',
      expenseAccountId: '90',
      taxes: [
        { key: 'GST', label: 'GST (5%)', taxCodeId: '4' },
        { key: 'EXEMPT', label: 'No tax', taxCodeId: '6' },
      ],
      saved: false,
    });
  });

  it('uses the owner’s choice for what is sent next, and records who chose it', async () => {
    await connect();
    qbo.store.TaxCode!.push({ Id: '7', SyncToken: '0', Name: 'Zero-rated', Active: true });
    const { id, url } = await accounting();

    expect((await owner.put(url, { incomeAccountId: '999', expenseAccountId: '91', taxCodes: { GST: '4', EXEMPT: '7' } })).status).toBe(400);
    expect((await owner.put(url, { incomeAccountId: '79', expenseAccountId: '91', taxCodes: { GST: '4' } })).status).toBe(400);
    expect((await owner.put(url, { incomeAccountId: '79', expenseAccountId: '91', taxCodes: { GST: '999', EXEMPT: '7' } })).status).toBe(400);
    expect((await owner.put(url, { incomeAccountId: '79', expenseAccountId: '79', taxCodes: { GST: '4', EXEMPT: '7' } })).status).toBe(400);
    const choice = { incomeAccountId: '79', expenseAccountId: '91', taxCodes: { GST: '4', EXEMPT: '7' } };
    expect((await manager.put(url, choice)).status).toBe(403);

    const res = await owner.put(url, choice);
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    expect(res.body).toMatchObject({ incomeAccountId: '79', expenseAccountId: '91', saved: true, taxes: [{ taxCodeId: '4' }, { taxCodeId: '7' }] });
    expect(await prisma.system.auditLog.findFirst({ where: { entityId: id, action: 'quickbooks_accounting' } })).toMatchObject({
      after: { incomeAccountId: '79', expenseAccountId: '91', taxCodeMap: { GST: '4', EXEMPT: '7' } },
    });

    await invoice();
    await sendAll();
    expect(qbo.all('Item')).toEqual([expect.objectContaining({ IncomeAccountRef: { value: '79' } })]);
    expect((await rows())[0]).toMatchObject({ status: 'SENT' });
  });
});

describe('supplier bills', () => {
  /** A placed order at location A: 2 windshields at $250 (their no. FW04512) and 10 urethane at $12.50. */
  async function placedOrder() {
    const db = prisma.system;
    const part = (code: string, name: string, defaultPriceCents: number) =>
      db.catalogItem.upsert({ where: { code }, update: {}, create: { kind: 'PART', code, name, defaultPriceCents, trackInventory: true } });
    const glass = await part('WS-100', 'Windshield', 40000);
    const urethane = await part('URE-1', 'Urethane', 3500);
    const supplier =
      (await db.supplier.findFirst({ where: { name: 'Prairie Glass Supply' } })) ??
      (await db.supplier.create({ data: { name: 'Prairie Glass Supply', email: 'orders@prairie.test', accountNumber: 'PAG-1' } }));
    const draft = await manager.post('/purchase-orders', {
      supplierId: supplier.id,
      supplierReference: 'SO-881',
      lines: [
        { itemId: glass.id, quantity: 2, unitCostCents: 25000, supplierCode: 'FW04512' },
        { itemId: urethane.id, quantity: 10, unitCostCents: 1250 },
      ],
    });
    expect(draft.status, JSON.stringify(draft.body)).toBe(201);
    const placed = await manager.post(`/purchase-orders/${draft.body.id}/place`);
    expect(placed.status).toBe(200);
    return placed.body as { id: string; number: number; lines: { id: string }[] };
  }

  it('sends each delivery as a bill from the supplier, with GST, once', async () => {
    const early = await placedOrder();
    await manager.post(`/purchase-orders/${early.id}/receive`, { lines: [{ lineId: early.lines[1]!.id, quantity: 1 }] });
    expect(await rows()).toHaveLength(0); // not connected yet

    await connect();
    await prisma.system.location.update({ where: { id: fx.locA }, data: { quickbooksLocationId: '2', quickbooksLocationName: 'Nisku' } });
    const po = await placedOrder();
    const [ws, ure] = po.lines;
    const first = await manager.post(`/purchase-orders/${po.id}/receive`, {
      lines: [
        { lineId: ws!.id, quantity: 1, unitCostCents: 26000 },
        { lineId: ure!.id, quantity: 10 },
      ],
      note: 'Packing slip 4471',
    });
    expect(first.status, JSON.stringify(first.body)).toBe(200);
    const [row] = await rows();
    expect(row).toMatchObject({ entityType: 'Bill', action: 'send', status: 'PENDING', locationId: fx.locA, label: `Bill · PO #${po.number} · Prairie Glass Supply` });

    await run(row!.id);
    await run(row!.id);
    expect(qbo.all('Vendor')).toEqual([
      expect.objectContaining({ DisplayName: 'Prairie Glass Supply', PrimaryEmailAddr: { Address: 'orders@prairie.test' }, AcctNum: 'PAG-1' }),
    ]);
    expect(qbo.all('Bill')).toHaveLength(1);
    const [bill] = qbo.all('Bill');
    expect(bill).toMatchObject({
      DocNumber: `PO${po.number}-1`,
      VendorRef: { value: qbo.all('Vendor')[0]!.Id },
      GlobalTaxCalculation: 'TaxExcluded',
      DepartmentRef: { value: '2' },
      TotalAmt: 404.25, // $260 + $125, plus 5% GST
    });
    expect(bill!.PrivateNote).toContain('SO-881');
    expect(bill!.PrivateNote).toContain('Packing slip 4471');
    expect(bill!.Line).toEqual([
      expect.objectContaining({
        Amount: 260,
        Description: 'WS-100 Windshield × 1 (their no. FW04512)',
        AccountBasedExpenseLineDetail: { AccountRef: { value: '90' }, TaxCodeRef: { value: '4' } },
      }),
      expect.objectContaining({ Amount: 125, Description: 'URE-1 Urethane × 10' }),
    ]);
    expect(await prisma.system.quickBooksSync.findUniqueOrThrow({ where: { id: row!.id } })).toMatchObject({ status: 'SENT', warning: null, qboId: bill!.Id });

    // The rest arrives: a second bill, same vendor.
    await manager.post(`/purchase-orders/${po.id}/receive`, { lines: [{ lineId: ws!.id, quantity: 1 }] });
    await sendAll();
    expect(qbo.all('Vendor')).toHaveLength(1);
    expect(qbo.all('Bill').map((b) => [b.DocNumber, b.TotalAmt])).toEqual([
      [`PO${po.number}-1`, 404.25],
      [`PO${po.number}-2`, 262.5],
    ]);

    const log = await owner.get('/quickbooks/syncs');
    expect(log.body.items[0]).toMatchObject({ entityType: 'Bill', link: `/ordering/${po.id}` });
  });
});
