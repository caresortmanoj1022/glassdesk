import { expect, test, type Page } from '@playwright/test';

const HEADERS = { 'x-glassdesk-client': 'web' };

async function login(page: Page, email: string, password = 'Password123!') {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

test('manager deletes a customer, brings it back and reads its history', async ({ page }, info) => {
  const last = `Activity${info.project.name}${Date.now()}`;
  await login(page, 'manager.nisku@example.com');
  const created = await page.request.post('/api/customers', { headers: HEADERS, data: { type: 'RETAIL', firstName: 'Robin', lastName: last } });
  expect(created.status()).toBe(201);
  const id = ((await created.json()) as { id: string }).id;
  expect((await page.request.patch(`/api/customers/${id}`, { headers: HEADERS, data: { phone: '780-555-0123' } })).status()).toBe(200);

  // Delete it from its page.
  await page.goto(`/customers/${id}`);
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('Deleted', { exact: true })).toBeVisible();

  // Bring it back from Settings → Deleted items.
  await page.goto('/settings');
  await page.getByRole('link', { name: /Deleted items/ }).click();
  await page.getByLabel('Search deleted items').fill(last);
  const row = page.getByTestId('deleted-row').filter({ hasText: last });
  await expect(row).toHaveCount(1);
  await expect(row).toContainText('Deleted');
  await expect(row).toContainText('by Marcus Manager');
  await row.getByRole('button', { name: /Restore/ }).click();
  await expect(page.getByRole('status')).toContainText(`Robin ${last} is back.`);
  await expect(row).toHaveCount(0);

  // Its history, from the customer page.
  await page.goto(`/customers/${id}`);
  await expect(page.getByText('Deleted', { exact: true })).toHaveCount(0);
  await page.getByRole('link', { name: 'Activity' }).click();
  await expect(page.getByText(`History of Customer Robin ${last}`)).toBeVisible();
  const rows = page.getByTestId('activity-row');
  await expect(rows).toHaveCount(4);
  await expect(rows.nth(0)).toContainText('Restored');
  await expect(rows.nth(1)).toContainText('Deleted');
  await expect(rows.nth(2)).toContainText('Changed');
  await expect(rows.nth(3)).toContainText('Created');
  await rows.nth(2).getByRole('button', { name: '1 change' }).click();
  await expect(rows.nth(2).getByTestId('activity-changes')).toContainText('Phone');
  await expect(rows.nth(2).getByTestId('activity-changes')).toContainText('780-555-0123');

  // Filter the whole log by action.
  await page.getByRole('button', { name: 'Show everything' }).click();
  await page.getByLabel('Action').selectOption({ label: 'Restored' });
  await expect(rows.filter({ hasNotText: 'Restored' })).toHaveCount(0);
  await expect(rows.first()).toContainText('Restored');
});

test('technicians have no activity log or deleted items', async ({ page }, info) => {
  test.skip(info.project.name === 'ipad', 'Same check on both sizes; once is enough');
  await login(page, 'tech1@example.com');
  await page.goto('/settings');
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Activity log/ })).toHaveCount(0);
  await expect(page.getByRole('link', { name: /Deleted items/ })).toHaveCount(0);
  expect((await page.request.get('/api/deleted-records')).status()).toBe(403);
  expect((await page.request.get('/api/audit-logs')).status()).toBe(403);
});
