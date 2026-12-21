import { expect, test, type Page } from '@playwright/test';
import { DateTime } from 'luxon';

const HEADERS = { 'x-glassdesk-client': 'web' };

async function login(page: Page, email: string) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

test('technician on the shared iPad starts and completes a job from Today', async ({ browser }) => {
  // A manager books a job for Tara through the API with the manager's session: today if Nisku is
  // open today, otherwise on its next open day (bookings outside opening hours are refused).
  const office = await browser.newPage();
  await login(office, 'manager.nisku@example.com');
  const nisku = ((await (await office.request.get('/api/locations')).json()) as {
    code: string;
    timezone: string;
    opensAt: string;
    openDays: number[];
  }[]).find((l) => l.code === 'NIS')!;
  const today = DateTime.now().setZone(nisku.timezone).startOf('day');
  const daysAhead = [0, 1, 2, 3, 4, 5, 6].find((n) => nisku.openDays.includes(today.plus({ days: n }).weekday % 7))!;
  const [h, m] = nisku.opensAt.split(':').map(Number);
  const start = today.plus({ days: daysAhead }).set({ hour: h! + 1, minute: m! }).toJSDate();
  const staff = (await (await office.request.get('/api/calendar/staff')).json()) as { id: string; name: string }[];
  const tara = staff.find((s) => s.name === 'Tara Technician')!;
  const customers = (await (await office.request.get('/api/customers?q=Aspen')).json()) as { items: { id: string }[] };
  const po = `PO-TODAY-${Date.now()}`;
  const created = await office.request.post('/api/jobs', {
    headers: HEADERS,
    data: {
      customerId: customers.items[0]!.id,
      status: 'SCHEDULED',
      scheduledStart: start.toISOString(),
      scheduledEnd: new Date(start.getTime() + 60 * 60_000).toISOString(),
      assignedUserId: tara.id,
      poNumber: po,
      lines: [{ kind: 'SERVICE', description: 'Rock chip repair (e2e)', quantity: 1, unitPriceCents: 5900 }],
    },
  });
  expect(created.status()).toBe(201);
  const job = (await created.json()) as { number: number };
  await office.close();

  const page = await browser.newPage();
  await login(page, 'ipad.nisku@example.com');
  await page.getByRole('button', { name: 'Tara Technician' }).click();
  for (const d of '1111') await page.getByRole('button', { name: d, exact: true }).click();
  await page.getByRole('button', { name: 'Unlock' }).click();
  await expect(page.getByRole('heading', { name: /Hello, Tara/ })).toBeVisible();

  await page.goto('/today');
  await expect(page.getByRole('heading', { name: 'Today' })).toBeVisible();
  for (let n = 0; n < daysAhead; n++) await page.getByRole('button', { name: 'Next day' }).click();
  await expect(page.getByRole('button', { name: 'My jobs' })).toHaveAttribute('aria-pressed', 'true');
  const card = page.getByTestId('today-job').filter({ hasText: `#${job.number}` });
  await expect(card).toContainText('Rock chip repair (e2e)');
  await card.getByRole('button', { name: 'Start work' }).click();
  await expect(card.getByRole('button', { name: 'Complete job' })).toBeVisible();
  await card.getByRole('button', { name: 'Complete job' }).click();
  await expect(card).toContainText('Completed');
  await expect(card.getByRole('button', { name: 'Complete job' })).toHaveCount(0);
});
