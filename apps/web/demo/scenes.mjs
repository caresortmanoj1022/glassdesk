/* global document, window -- page.evaluate callbacks run in the browser */
/**
 * One scene per feature shown to the client. Each starts by signing in, so scenes can be joined
 * into one video (a day's work, or a whole milestone). Add a scene when a feature is finished.
 *
 * Scenes run on a freshly built demo database (pnpm demo:db): they rely on the seed's data, and
 * some change it (deliveries, deletions), so rebuild before recording again.
 */
import { startFakeQuickBooks, STANDIN_PORT } from './fake-quickbooks.mjs';
import { apiAs, BASE, ok, sleep } from './lib.mjs';

/** @type {Record<string, { title: string; milestone: number; prepare?: () => Promise<unknown>; run: (page: import('@playwright/test').Page, d: ReturnType<typeof import('./lib.mjs').director>, prepared?: any) => Promise<void> }>} */
export const SCENES = {
  // ───────── Milestone 1: app-wide changes from the client's feedback (29 Dec 2026)
  'feedback-search-dates': {
    title: 'Dashboard guide, search box and DD/MM/YYYY dates',
    milestone: 1,
    async run(page, d) {
      await d.login('manager.nisku@example.com');
      await d.caption('From your feedback: the dashboard now says what each screen is for', 4000);

      const box = page.getByRole('combobox', { name: 'Search everything' });
      await d.caption('Search from any screen with the box at the top right', 1200);
      await d.type(box, 'aspen');
      await d.caption('Jobs, customers and invoices that match, as you type', 3000);
      await d.click(page.getByRole('group', { name: 'Customers' }).getByRole('option').first(), 1800);
      await page.waitForURL(/\/customers\/[0-9a-f-]{36}$/);
      await d.caption('One tap opens the customer', 2200);

      await d.type(box, 'fleet');
      await d.caption('Every fleet customer, their jobs and their invoices', 3000);
      const seeAll = page.getByRole('option', { name: /^See all/ }).first();
      if (await seeAll.isVisible()) {
        await d.click(seeAll, 1800);
        await d.caption('“See all” opens the full list, already searched', 2600);
      } else {
        await d.click(page.getByRole('group', { name: 'Jobs' }).getByRole('option').first(), 1800);
        await d.caption('Straight into the job', 2200);
      }

      await d.caption('Dates now read day/month/year everywhere: lists…', 2600);
      await d.click(d.nav('Invoices'), 2600);
      await d.caption('…the calendar…', 600);
      await d.click(d.nav('Calendar'), 1000);
      await d.click(page.getByRole('tab', { name: 'Week' }), 2600);
      await d.caption('…reports, PDFs and downloads', 600);
      await d.click(d.nav('Reports'), 1000);
      await d.click(page.getByRole('link', { name: /Sales/ }).first(), 2800);

      await d.caption('Date boxes take DD/MM/YYYY on every computer and iPad', 1000);
      await d.click(d.nav('Jobs'), 1000);
      await d.click(page.getByRole('link', { name: 'New job' }).first(), 1500);
      await d.type(page.getByLabel('Date'), '15/01/2027');
      await d.caption('Type it, or pick it from the calendar button', 2000);
      await d.point(page.getByRole('button', { name: 'Pick a day' }));
      await sleep(2000);
      await d.caption('', 300);
    },
  },

  // ───────── Milestone 4: jobs (24 Dec 2026)
  'job-new-customer': {
    title: 'New customer from the job form',
    milestone: 4,
    async run(page, d) {
      await d.login('manager.nisku@example.com');
      await d.caption('A walk-in who isn’t in the system yet: add them while making the job', 1500);
      await d.click(d.nav('Jobs'), 1300);
      await d.click(page.getByRole('link', { name: 'New job' }).first(), 1500);
      await d.type(page.getByLabel('Find customer'), 'Wendy Larsen');
      await d.caption('No match, so “New customer” opens the customer form right here', 1800);
      await d.click(page.getByRole('button', { name: 'New customer' }), 1200);
      const customer = page.getByRole('dialog', { name: 'New customer' });
      await d.type(customer.getByLabel('First name'), 'Wendy');
      await d.type(customer.getByLabel('Last name'), 'Larsen');
      await d.type(customer.getByLabel('Phone', { exact: true }), '780-555-0199');
      await d.click(customer.getByRole('button', { name: 'Add customer' }), 1500);
      await d.caption('Saved and already picked for the job. Now her vehicle', 1500);
      await d.click(page.getByRole('button', { name: 'Add vehicle' }), 1200);
      const vehicle = page.getByRole('dialog', { name: 'Add vehicle' });
      await d.type(vehicle.getByLabel('Year'), '2021');
      await d.type(vehicle.getByLabel('Make'), 'Ford');
      await d.type(vehicle.getByLabel('Model'), 'F-150');
      await d.click(vehicle.getByRole('button', { name: 'Add vehicle' }), 1500);
      await d.show(page.locator('#job-vehicle'), 1500);
      await d.caption('Add the work and create the job — no trip to the Customers page', 1200);
      await d.click(page.getByRole('button', { name: 'Custom line' }), 800);
      await d.type(page.getByLabel('Line 1 description'), 'Rock chip repair');
      await d.type(page.getByLabel('Line 1 unit price'), '49.00');
      await d.click(page.getByRole('button', { name: 'Create job' }), 2000);
      await page.waitForURL(/\/jobs\/[0-9a-f-]{36}$/);
      await d.caption('The job, with the new customer and vehicle', 3000);
      await d.caption('', 300);
    },
  },

  // ───────── Milestone 5: invoices and payments (21 Dec 2026)
  'invoice-pdf': {
    title: 'Invoice PDF',
    milestone: 5,
    async run(page, d) {
      await d.login('owner@example.com');
      await d.caption('Every invoice as a PDF, ready to email or print', 1500);
      await d.click(d.nav('Invoices'), 1500);
      await d.click(page.getByTestId('invoice-row').first(), 2000);
      await d.show(page.getByTestId('invoice-paper'), 1500);
      await d.top(500);
      await d.caption('Download PDF saves the invoice as a file');
      const download = page.waitForEvent('download');
      await d.click(page.getByRole('link', { name: 'Download PDF' }), 600);
      await d.caption(`Saved as ${(await download).suggestedFilename()}`, 2200);
      const invoiceUrl = page.url();
      // Show the file in the browser's PDF viewer (the app sends it as a download).
      await page.route('**/api/invoices/*/pdf', async (route) => {
        const r = await route.fetch();
        await route.fulfill({ response: r, headers: { ...r.headers(), 'content-disposition': 'inline; filename="invoice.pdf"' } });
      });
      await page.goto(`${BASE}/api/invoices/${invoiceUrl.split('/').pop()}/pdf`).catch(() => {});
      await sleep(3500);
      await page.mouse.move(790, 420, { steps: 20 });
      await page.mouse.wheel(0, 500);
      await sleep(3500);
      await page.unroute('**/api/invoices/*/pdf');
      await page.goto(invoiceUrl);
      await sleep(1000);
      await d.caption('', 300);
    },
  },

  statements: {
    title: 'Monthly statements',
    milestone: 5,
    async run(page, d) {
      await d.login('owner@example.com');
      await d.caption('Monthly statements for every business account, in one go');
      await d.click(d.nav('Invoices'), 1300);
      await d.click(page.getByRole('link', { name: /Monthly statements/ }), 2000);
      const month = page.getByLabel('Month', { exact: true });
      const last = await month.locator('option').nth(1).textContent();
      await d.select(month, last.trim());
      await d.caption('Every account that owes money that month, with its balance', 2600);
      await d.caption('Open one to check it');
      await d.click(page.getByTestId('statement-account').first(), 2200);
      await sleep(1500);
      await page.mouse.wheel(0, 400);
      await sleep(2000);
      await page.goBack();
      await sleep(1500);
      await d.caption('“Print all” prints every statement, one per page');
      await d.point(page.getByRole('button', { name: /Print all/ }));
      await sleep(1200);
      // What the printer gets, without opening the print dialog.
      await page.emulateMedia({ media: 'print' });
      await d.top(1500);
      for (let i = 0; i < 3; i++) {
        await page.mouse.wheel(0, 650);
        await sleep(1500);
      }
      await page.emulateMedia({ media: 'screen' });
      await d.top(800);
      await d.caption('', 300);
    },
  },

  // ───────── Milestone 7: ordering (22 Dec 2026)
  ordering: {
    title: 'Ordering',
    milestone: 7,
    async run(page, d) {
      await d.login('manager.nisku@example.com');
      await d.caption('Ordering: buying glass and supplies from your suppliers', 1500);
      await d.click(d.nav('Ordering'), 1500);
      await d.caption('Every order waiting for delivery, at a glance', 2500);

      await d.caption('Suppliers: contact details, your account number, and their part numbers');
      await d.click(page.getByRole('link', { name: 'Suppliers' }), 1800);
      await d.click(page.getByRole('button', { name: 'Edit Prairie Glass Distributors' }), 1200);
      await d.show(page.getByTestId('supplier-parts'), 2800);
      await d.click(page.getByRole('dialog').getByRole('button', { name: 'Cancel' }), 800);

      await d.click(page.getByRole('link', { name: 'Ordering' }).first(), 1200);
      await d.caption('A new order: choose the supplier and add the parts');
      await d.click(page.getByRole('link', { name: 'New order' }), 1500);
      await d.select(page.getByLabel('Supplier', { exact: true }), 'Northline Auto Glass Supply');
      await d.type(page.getByLabel('Add a part'), 'primer');
      await sleep(900);
      await d.click(page.getByRole('list', { name: 'Matching parts' }).getByRole('button', { name: /GD-PRM-7001/ }), 1000);
      await d.type(page.getByLabel('Quantity'), '12');
      await d.type(page.getByLabel('Their part no.'), 'NL-PR-250');
      await d.caption('Costs are before GST. Save as a draft, or place the order once it is sent', 2200);
      await d.click(page.getByRole('button', { name: 'Save and place order' }), 2200);
      await d.caption('Placed: it now shows as waiting for delivery', 2200);

      await d.click(page.getByRole('link', { name: 'Ordering' }).first(), 1200);
      await d.caption('This order has glass for a booked job');
      await d.click(page.getByTestId('order-row').filter({ hasText: 'Prairie Glass Distributors' }), 1800);
      await d.show(page.getByRole('link', { name: /For job #/ }), 2200);
      await d.top();
      await d.caption('When the box arrives, enter what came in');
      await d.click(page.getByRole('button', { name: 'Receive delivery' }), 1200);
      await d.type(page.locator('#rcv-qty-1'), '1');
      await d.type(page.locator('#rcv-note'), 'Packing slip 55120');
      await d.click(page.getByRole('button', { name: 'Receive into stock' }), 1800);
      await d.caption('Part received: what is missing stays on order until it arrives', 1500);
      await d.show(page.getByTestId('order-delivery').first(), 2500);

      await d.caption('The windshields are in stock straight away, at the order’s cost');
      await d.click(page.getByTestId('order-line').first().getByRole('link').first(), 1800);
      await d.show(page.getByRole('link', { name: 'Order #1' }).first(), 3000);

      await page.goBack();
      await sleep(1500);
      await d.caption('And the job shows its glass has arrived — technicians see this too, without costs');
      await d.click(page.getByRole('link', { name: /For job #/ }), 1800);
      await d.show(page.getByText('Parts on order'), 3500);
      await d.caption('', 300);
    },
  },

  // ───────── Milestone 8: QuickBooks setup (23 Dec 2026). Needs QUICKBOOKS_* keys set, even fake ones,
  // or the page asks for the app keys first. Nothing here signs in to Intuit.
  quickbooks: {
    title: 'QuickBooks setup',
    milestone: 8,
    async run(page, d) {
      await d.login('owner@example.com');
      await d.caption('New: QuickBooks Online setup, for the owner only', 1500);
      await d.click(d.nav('Settings'), 1200);
      await d.click(page.getByRole('link', { name: /QuickBooks/ }), 1800);
      await d.caption('Choose how your shops use QuickBooks', 1200);
      const one = page.getByRole('radio', { name: /One QuickBooks company for all shops/ });
      const each = page.getByRole('radio', { name: /separate QuickBooks company for each shop/ });
      await d.point(one);
      await d.caption('One company for both shops: every invoice and payment is tagged Nisku or Leduc', 3200);
      await d.click(each, 1200);
      await d.caption('Or a separate QuickBooks company for each shop, each with its own sign-in', 1500);
      await d.show(page.getByRole('heading', { name: 'Nisku' }), 2500);
      await d.top();
      await d.click(one, 1200);
      await d.point(page.getByRole('button', { name: 'Connect QuickBooks' }));
      await d.caption('Connect signs in to QuickBooks. Once connected, each shop is matched to its QuickBooks Location', 3500);
      await d.caption('Next: invoices, payments, customers and supplier bills sent to QuickBooks automatically', 3500);
      await d.caption('', 300);
    },
  },

  // ───────── Milestone 8: QuickBooks sending (24 Dec 2026), against the local stand-in for QuickBooks.
  // For reviewing the work, not for the client: start the app with QuickBooks keys (fake ones do) and
  // QUICKBOOKS_STANDIN_URL=http://localhost:4555. The scene starts the stand-in itself.
  'quickbooks-sync': {
    title: 'QuickBooks sending (practice stand-in)',
    milestone: 8,
    async prepare() {
      const server = await startFakeQuickBooks();
      const manager = await apiAs('manager.nisku@example.com');
      const list = await ok(await manager.get('/api/jobs?status=COMPLETED'), 'jobs');
      let job;
      for (const j of list.items ?? list) {
        const full = await ok(await manager.get(`/api/jobs/${j.id}`), 'job');
        if (full.canInvoice) {
          job = full;
          break;
        }
      }
      await manager.dispose();
      if (!job) throw new Error('No completed Nisku job ready to invoice; rebuild with pnpm demo:db');
      return { server, job };
    },
    async run(page, d, { server, job }) {
      try {
        await d.login('owner@example.com');
        await d.caption('QuickBooks sending, shown with a practice stand-in for QuickBooks (not the real one)', 3000);
        await d.click(d.nav('Settings'), 1000);
        await d.click(page.getByRole('link', { name: /QuickBooks/ }), 1500);
        await d.caption('Connect: the owner signs in to QuickBooks and allows access', 1200);
        await d.click(page.getByRole('button', { name: 'Connect QuickBooks' }), 2200);
        await d.caption('(The stand-in plays the QuickBooks sign-in page)', 1500);
        await d.click(page.getByRole('link', { name: 'Allow' }), 1500);
        await page.waitForURL(/connected=1/);
        await d.caption('Connected. Each shop is tagged with its QuickBooks Location', 1500);
        await d.select(page.getByLabel('Leduc', { exact: true }), 'Leduc');
        await d.select(page.getByLabel('Nisku', { exact: true }), 'Nisku');
        await d.caption('Walk-in customers: each their own QuickBooks customer, or grouped under one', 1500);
        await d.show(page.getByRole('heading', { name: 'What is sent' }), 3500);

        await d.caption(`Job #${job.number} is done: create its invoice as usual`);
        await page.goto(`${BASE}/jobs/${job.id}`);
        await sleep(1500);
        page.once('dialog', (dialog) => dialog.accept());
        await d.click(page.getByRole('button', { name: 'Create invoice' }), 1000);
        await page.waitForURL(/\/invoices\//);
        await sleep(1500);
        await d.caption('The customer pays by cheque: record the payment', 1000);
        await d.click(page.getByRole('button', { name: 'Record payment' }), 1200);
        await d.select(page.getByLabel('Method'), 'Cheque');
        await d.type(page.getByLabel('Reference (optional)'), '10452');
        const at = page.getByLabel('Received at');
        if (await at.isVisible()) await d.select(at, 'Nisku');
        await d.click(page.getByRole('button', { name: 'Save payment' }), 1500);
        await d.caption('Nothing else to do: both go to QuickBooks by themselves, a few seconds later', 3500);

        await d.click(d.nav('Settings'), 800);
        await d.click(page.getByRole('link', { name: /QuickBooks/ }), 1200);
        const sent = page.getByTestId('sync-row').filter({ hasText: 'Sent' });
        for (let i = 0; i < 15 && (await sent.count()) < 2; i += 1) {
          await sleep(2000);
          await page.reload();
        }
        await sleep(800);
        await page.getByRole('heading', { name: 'Sent to QuickBooks' }).scrollIntoViewIfNeeded();
        await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }));
        await d.caption('The log on the QuickBooks page: invoice and payment sent', 5000);

        await page.goto(`http://localhost:${STANDIN_PORT}/`);
        // Captions are kept per site, so set it again here.
        await d.caption('And this is what QuickBooks received: customer, item, GST, the Nisku location, the payment', 5000);
        await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }));
        await sleep(3500);
        await d.caption('', 300);
      } finally {
        server.close();
      }
    },
  },

  // ───────── Milestone 8: QuickBooks app keys, accounts and supplier bills (28 Dec 2026), against the
  // local stand-in. For reviewing the work, not for the client. Start the app WITHOUT QuickBooks keys
  // in .env (the scene types them in), with QUICKBOOKS_TOKEN_KEY and QUICKBOOKS_STANDIN_URL=http://localhost:4555.
  'quickbooks-bills': {
    title: 'QuickBooks keys, accounts and supplier bills (practice stand-in)',
    milestone: 8,
    async prepare() {
      const server = await startFakeQuickBooks();
      const manager = await apiAs('manager.nisku@example.com');
      const orders = await ok(await manager.get('/api/purchase-orders?status=open'), 'orders');
      const order = (orders.items ?? orders).find((o) => o.supplier?.name === 'Prairie Glass Distributors') ?? (orders.items ?? orders)[0];
      await manager.dispose();
      if (!order) throw new Error('No open purchase order; rebuild with pnpm demo:db');
      return { server, order };
    },
    async run(page, d, { server, order }) {
      try {
        await d.login('owner@example.com');
        await d.caption('QuickBooks, shown with a practice stand-in for QuickBooks (not the real one)', 3000);
        await d.click(d.nav('Settings'), 1000);
        await d.click(page.getByRole('link', { name: /QuickBooks/ }), 1500);
        await d.caption('New: the owner enters the QuickBooks app keys here, no server file to edit', 1500);
        await d.show(page.getByTestId('quickbooks-app-keys'), 1500);
        await d.type(page.getByLabel('Client ID'), 'ABdemo1x9QkP0practice');
        await d.type(page.getByLabel('Client Secret'), 'practice-secret-123');
        await d.caption('The secret is stored encrypted and never shown again. Sandbox while testing', 2500);
        await d.point(page.getByRole('button', { name: 'Copy redirect URI' }));
        await d.caption('This address goes into the Intuit app once', 2200);
        await d.click(page.getByRole('button', { name: 'Save keys' }), 2000);
        await d.top(800);
        await d.caption('Keys saved: Connect is switched on', 1200);
        await d.click(page.getByRole('button', { name: 'Connect QuickBooks' }), 2200);
        await d.click(page.getByRole('link', { name: 'Allow' }), 1500);
        await page.waitForURL(/connected=1/);
        await d.select(page.getByLabel('Leduc', { exact: true }), 'Leduc');
        await d.select(page.getByLabel('Nisku', { exact: true }), 'Nisku');

        await d.caption('New: choose where sales and supplier bills go, and the tax codes', 1500);
        const accounting = page.getByTestId('quickbooks-accounting');
        await d.show(accounting, 2500);
        await d.caption('Picked automatically; check them and save', 1500);
        await d.click(accounting.getByRole('button', { name: 'Confirm and save' }), 2000);

        await d.caption(`New: a delivery on order #${order.number} becomes a supplier bill`, 1200);
        await page.goto(`${BASE}/ordering/${order.id}`);
        await sleep(1500);
        await d.click(page.getByRole('button', { name: 'Receive delivery' }), 1200);
        await d.type(page.locator('#rcv-qty-1'), '1');
        await d.type(page.locator('#rcv-note'), 'Packing slip 55120');
        await d.click(page.getByRole('button', { name: 'Receive into stock' }), 1500);
        await d.caption('Received into stock as usual. The bill goes to QuickBooks by itself', 3000);

        await d.click(d.nav('Settings'), 800);
        await d.click(page.getByRole('link', { name: /QuickBooks/ }), 1200);
        const sent = page.getByTestId('sync-row').filter({ hasText: 'Bill' }).filter({ hasText: 'Sent' });
        for (let i = 0; i < 15 && (await sent.count()) < 1; i += 1) {
          await sleep(2000);
          await page.reload();
        }
        await d.show(sent.first(), 800);
        await d.caption('In the log: the bill was sent', 4000);

        await page.goto(`http://localhost:${STANDIN_PORT}/`);
        await d.caption('What QuickBooks received: the bill with GST, the Nisku location, and the supplier as a vendor', 2000);
        await page.getByRole('heading', { name: 'Bills' }).scrollIntoViewIfNeeded();
        await sleep(6000);
        await d.caption('', 300);
      } finally {
        server.close();
      }
    },
  },

  // ───────── Milestone 9: activity log and restore (23 Dec 2026)
  activity: {
    title: 'Activity log and deleted items',
    milestone: 9,
    /** Some history to look at: the seed writes none. */
    async prepare() {
      const manager = await apiAs('manager.nisku@example.com');
      const [jobA, jobB] = (await ok(await manager.get('/api/jobs?status=SCHEDULED'), 'jobs')).items;
      await ok(await manager.post(`/api/jobs/${jobA.id}/status`, { data: { to: 'IN_PROGRESS' } }), 'start job');
      const list = await ok(await manager.get('/api/customers?type=RETAIL'), 'customers');
      const customers = list.items ?? list;
      await ok(await manager.patch(`/api/customers/${customers[0].id}`, { data: { phone: '780-555-0144' } }), 'phone');

      const ipad = await apiAs('ipad.nisku@example.com');
      const people = await ok(await ipad.get('/api/auth/device/users'), 'device users');
      const tech = people.find((p) => p.name.startsWith('Tara')) ?? people[0];
      await ok(await ipad.post('/api/auth/device/unlock', { data: { userId: tech.id, pin: '1111' } }), 'unlock');
      await ok(await ipad.post(`/api/jobs/${jobA.id}/notes`, { data: { body: 'Moulding clips cracked, used a new set' } }), 'ipad note');
      await ok(await ipad.post('/api/auth/device/lock'), 'lock');

      const note = await ok(await manager.post(`/api/jobs/${jobB.id}/notes`, { data: { body: 'Customer asked for a call before 9' } }), 'note');
      await ok(await manager.delete(`/api/jobs/${jobB.id}/notes/${note.id}`), 'delete note');
      await Promise.all([manager.dispose(), ipad.dispose()]);
      return { job: jobA, customer: customers[1] };
    },
    async run(page, d, { job, customer }) {
      await d.login('owner@example.com');
      await d.caption('The Activity log: who changed what, and when', 1500);
      await d.click(d.nav('Settings'), 1300);
      await d.click(page.getByRole('link', { name: /Activity log/ }), 1500);
      await d.caption('Every change, newest first, with a link to the record', 3000);

      await d.caption('Filter by person — including what a technician did on the shop iPad');
      await d.select(page.getByLabel('Person'), 'Tara Technician');
      await sleep(1800);
      await d.select(page.getByLabel('Person'), 'Everyone');
      await d.caption('…or by kind of record, action and dates');
      await d.select(page.getByLabel('Record'), 'Job');
      await d.click(page.getByRole('button', { name: /change/ }).first(), 2600);
      await d.click(page.getByRole('button', { name: 'Clear filters' }), 1000);
      await d.caption('Any view can be downloaded as a spreadsheet');
      await d.point(page.getByRole('link', { name: 'Download CSV' }));
      await sleep(2200);

      await d.caption('From a job, “Every change” opens its full history');
      await page.goto(`${BASE}/jobs/${job.id}`);
      await sleep(1500);
      await d.click(page.getByRole('link', { name: 'Every change' }), 1800);
      await d.caption(`History of job #${job.number}`, 3000);

      await d.caption('Deleted something by mistake? It can be brought back');
      await page.goto(`${BASE}/customers/${customer.id}`);
      await sleep(1500);
      await d.click(page.getByRole('button', { name: 'Delete', exact: true }), 1600);
      await d.click(d.nav('Settings'), 1200);
      await d.click(page.getByRole('link', { name: /Deleted items/ }), 1600);
      await d.caption('Settings → Deleted items: everything deleted, and who deleted it', 2600);
      await d.type(page.getByLabel('Search deleted items'), customer.displayName.split(' ').pop());
      await d.click(page.getByRole('button', { name: `Restore ${customer.displayName}` }), 1500);
      await d.caption('Restored in one tap', 1800);

      await page.goto(`${BASE}/customers/${customer.id}`);
      await sleep(1300);
      await d.caption('And the customer’s history shows who deleted and restored it');
      await d.click(page.getByRole('link', { name: 'Activity' }), 3500);
      await d.caption('', 300);
    },
  },

  // ───────── Milestone 4: jobs (30 Dec 2026)
  'job-move': {
    title: 'Move a job to another shop',
    milestone: 4,
    async prepare() {
      const manager = await apiAs('manager.nisku@example.com');
      const [job] = (await ok(await manager.get('/api/jobs?status=SCHEDULED'), 'jobs')).items;
      await manager.dispose();
      return { job };
    },
    async run(page, d, { job }) {
      await d.login('owner@example.com');
      await d.caption('Booked at the wrong shop? The owner can move a job', 1500);
      await d.click(page.getByTestId('location-switcher'), 700);
      await d.click(page.getByRole('menuitem', { name: /All locations/ }), 1500);
      await page.goto(`${BASE}/jobs/${job.id}`);
      await sleep(1500);
      await d.caption(`Job #${job.number} is at Nisku`, 2000);
      await d.click(page.getByRole('button', { name: 'Move to another shop' }), 1200);
      await d.caption('Its open invoice and the payments made for it move too', 2500);
      await d.type(page.getByLabel('Reason'), 'Customer is closer to Leduc');
      await d.click(page.getByRole('button', { name: 'Move job' }), 2200);
      await d.caption('Now at Leduc, in Leduc’s lists, calendar and reports', 3000);
      await d.caption('The move and the reason are in the job’s history');
      await d.click(page.getByRole('link', { name: 'Every change' }), 3500);
      await d.caption('', 300);
    },
  },

  // ───────── Milestone 9: data transfer (30 Dec 2026)
  'import-urable': {
    title: 'Import old records from Urable',
    milestone: 9,
    async run(page, d) {
      await d.login('owner@example.com');
      await d.caption('Bringing in your history from Urable: Settings → Import old records', 1200);
      await d.click(d.nav('Settings'), 1200);
      await d.click(page.getByRole('link', { name: /Import old records/ }), 1800);
      await d.caption('Export Customers and Jobs from Urable, then pick the two files here', 2800);
      await d.select(page.getByLabel('Put every job in'), 'Nisku');
      const files = urableSample();
      await d.point(page.getByLabel('Customers file'));
      await page.getByLabel('Customers file').setInputFiles({ name: 'customers.csv', mimeType: 'text/csv', buffer: Buffer.from(files.customers) });
      await sleep(800);
      await d.point(page.getByLabel('Jobs file'));
      await page.getByLabel('Jobs file').setInputFiles({ name: 'jobs.csv', mimeType: 'text/csv', buffer: Buffer.from(files.jobs) });
      await sleep(800);
      await d.caption('“Check files” is a trial run: nothing is saved yet');
      await d.click(page.getByRole('button', { name: 'Check files' }), 1500);
      await d.show(page.getByText('Ready to import'), 1200);
      await d.caption('What would come in, and anything that needs a look first', 3500);
      page.once('dialog', (dialog) => dialog.accept());
      await d.click(page.getByRole('button', { name: 'Import' }), 2000);
      await d.show(page.getByText('Imported', { exact: true }), 1500);
      await d.caption('Customers in Urable twice are merged into one', 2000);
      await d.click(d.nav('Customers'), 1000);
      await d.type(page.getByLabel('Search customers'), 'Prairie');
      await sleep(1200);
      await d.click(page.getByRole('link', { name: /Prairie Haulage/ }).first(), 1500);
      await d.caption('Their old jobs keep their Urable numbers, with what they still owe', 3500);
      await d.caption('', 300);
    },
  },

  // ───────── Help built into the app (31 Dec 2026)
  help: {
    title: 'Help button: answers from the user guide',
    milestone: 1,
    async run(page, d) {
      await d.login('manager.nisku@example.com');
      await page.goto(`${BASE}/invoices`);
      await sleep(1200);
      await d.caption('New: a help button on every screen, bottom right', 1500);
      await d.click(page.getByRole('button', { name: 'Help: ask how to do something' }), 1000);
      const panel = page.getByRole('dialog', { name: 'Help' });
      await d.caption('It suggests questions for the screen you are on', 2500);
      await d.click(panel.getByRole('button', { name: 'How do I record a payment?' }), 1500);
      await d.caption('Step-by-step answers from the user guide', 3000);
      await d.caption('Or ask in your own words');
      await d.type(panel.getByLabel('Your question'), 'customer paid three invoices with one cheque');
      await d.click(panel.getByRole('button', { name: 'Ask' }), 1500);
      await d.show(panel.getByTestId('help-answer').last(), 3500);
      await d.caption('Spelling mistakes are fine too');
      await d.type(panel.getByLabel('Your question'), 'monthly statment');
      await d.click(panel.getByRole('button', { name: 'Ask' }), 1500);
      await d.show(panel.getByTestId('help-answer').last(), 3000);
      await d.caption('It works without the internet or any AI service: nothing leaves the app', 3000);
      await d.click(panel.getByRole('button', { name: 'Close help' }), 600);

      await d.login('tech1@example.com');
      await d.caption('Answers fit each person’s role. A technician asks about payments…');
      await d.click(page.getByRole('button', { name: 'Help: ask how to do something' }), 800);
      await d.type(page.getByRole('dialog', { name: 'Help' }).getByLabel('Your question'), 'how do I record a payment');
      await d.click(page.getByRole('dialog', { name: 'Help' }).getByRole('button', { name: 'Ask' }), 1500);
      await d.caption('…and is told it needs a manager or the owner', 3500);
      await d.caption('', 300);
    },
  },

  // ───────── Milestone 6: stock (31 Dec 2026)
  'count-sheet': {
    title: 'Printable stock count sheet',
    milestone: 6,
    async run(page, d) {
      await d.login('manager.nisku@example.com');
      await d.caption('Stock counts can now start on paper', 1200);
      await page.goto(`${BASE}/stock/counts`);
      await sleep(1200);
      await d.click(page.getByRole('button', { name: 'Start a count' }), 1000);
      await d.click(page.getByRole('dialog').getByRole('button', { name: 'Start count' }), 1800);
      await d.caption('“Print count sheet” prints the list of parts to count');
      await d.point(page.getByRole('button', { name: 'Print count sheet' }));
      await sleep(1500);
      await page.emulateMedia({ media: 'print' });
      await d.caption('Every part with a box to write in, and no numbers to copy', 5000);
      await page.emulateMedia({ media: 'screen' });
      await d.caption('Then type what was written on the sheet, and post the count', 3000);
      await d.caption('', 300);
    },
  },
};

/** A small Urable export (both files in Urable's own layout). Every name and number is made up. */
function urableSample() {
  const row = (cells) => cells.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',');
  const C = ['ID', 'Type', 'Status', 'First Name', 'Last Name', 'Name', 'Address Line 1', 'Address Line 2', 'City', 'State', 'Postal Code', 'Country', 'Phone Number', 'Email', 'Notes', 'Tax Exempt', 'Created'];
  const J = ['ID', 'Job #', 'Type', 'Status', 'Title', 'Payment Status', 'Customer Name', 'Customer Email', 'Customer Phone Number', 'Drop off', 'Start', 'End', 'Completed', 'Assignees', 'Items', 'VINs', 'License Plates', 'Stock Numbers', 'Line Items', 'Subtotal', 'Tax Rate', 'Tax Amount', 'Non Taxable Amount', 'Discount Amount', 'Adjustments', 'Total', 'Amount Paid', 'Amount Due', 'Tip', 'Address Line 1', 'Address Line 2', 'City', 'State', 'Postal Code', 'Country', 'Custom Data', 'Notes', 'Created'];
  const jobDefaults = { Type: 'shop', 'Tax Rate': '5%', 'Discount Amount': '$0.00', Tip: '$0.00' };
  const customer = (c) => row(C.map((h) => c[h] ?? ''));
  const job = (c) => row(J.map((h) => c[h] ?? jobDefaults[h] ?? ''));
  const customers = [
    row(C),
    customer({ ID: 'u-1', Type: 'business', 'First Name': 'Prairie Haulage', Name: 'Prairie Haulage', 'Phone Number': '+17805550101', Email: 'ap@prairie.example', Created: '1/15/26, 9:00 a.m.' }),
    customer({ ID: 'u-2', Type: 'business', 'First Name': 'Prairie Haulage', Name: 'Prairie Haulage', 'Phone Number': '+17805550199', Created: '3/2/26, 9:00 a.m.' }),
    customer({ ID: 'u-3', Type: 'person', 'First Name': 'Robin', 'Last Name': 'Kessler', Name: 'Robin Kessler', 'Phone Number': '+17805550177', City: 'Leduc', State: 'AB', Country: 'CA', Created: '2/1/26, 10:00 a.m.' }),
  ];
  const jobs = [
    row(J),
    job({ ID: 'j1', 'Job #': '1500', Status: 'completed', Title: '2023 Ford F-150', 'Payment Status': 'paid', 'Customer Name': 'Prairie Haulage', Completed: '11/3/26, 10:45 a.m.', Created: '11/2/26, 2:15 p.m.', Items: '2023 Ford F-150', 'Line Items': 'Windshield Replacement', Subtotal: '$400.00', 'Tax Amount': '$20.00', Total: '$420.00', 'Amount Paid': '$420.00', 'Amount Due': '$0.00' }),
    job({ ID: 'j2', 'Job #': '1501', Status: 'completed', Title: 'Fleet unit 12', 'Payment Status': 'pending', 'Customer Name': 'Prairie Haulage', Completed: '12/10/26, 4:00 p.m.', Created: '12/9/26, 9:00 a.m.', Items: '2021 Western Star 4900', 'Line Items': 'Windshield Replacement', Subtotal: '$600.00', 'Tax Amount': '$30.00', Total: '$630.00', 'Amount Paid': '$100.00', 'Amount Due': '$530.00' }),
    job({ ID: 'j3', 'Job #': '1502', Status: 'completed', Title: '2019 Honda CR-V', 'Payment Status': 'paid', 'Customer Name': 'Robin Kessler', Completed: '12/18/26, 11:00 a.m.', Created: '12/17/26, 3:00 p.m.', Items: '2019 Honda CR-V', 'Line Items': 'Rock Chip Repair', Subtotal: '$35.00', 'Tax Amount': '$1.75', Total: '$36.75', 'Amount Paid': '$36.75', 'Amount Due': '$0.00' }),
  ];
  return { customers: customers.join('\r\n'), jobs: jobs.join('\r\n') };
}
