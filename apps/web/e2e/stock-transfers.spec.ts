import { expect, test, type Page } from '@playwright/test';

const HEADERS = { 'x-glassdesk-client': 'web' };

async function login(page: Page, email: string, password = 'Password123!') {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

test('owner moves a part from Nisku to Leduc and sees it in the part history', async ({ page }, info) => {
  // Desktop and iPad runs go in parallel: each moves its own part.
  const code = info.project.name === 'ipad' ? 'GD-WS-1006' : 'GD-WS-1005';
  await login(page, 'owner@example.com', process.env.E2E_OWNER_PASSWORD ?? 'Password123!');
  await page.getByTestId('location-switcher').click();
  await page.getByRole('menuitem', { name: 'All locations' }).click();
  await expect(page.getByTestId('location-switcher')).toContainText('All locations');

  await page.goto('/stock');
  await page.getByRole('link', { name: 'Transfers' }).click();
  await page.getByRole('link', { name: 'Move stock' }).click();
  await expect(page).toHaveURL(/\/stock\/transfers\/new$/);

  await page.getByLabel('From', { exact: true }).selectOption({ label: 'Nisku' });
  await page.getByLabel('To', { exact: true }).selectOption({ label: 'Leduc' });
  await page.getByLabel('Add a part').fill(code);
  await page.getByRole('list', { name: 'Matching parts' }).getByRole('button', { name: new RegExp(code) }).click();
  const qtyInput = page.getByLabel(`Quantity of ${code}`);
  await expect(qtyInput).toHaveValue('1');
  // Asking for more than Nisku has is caught before saving.
  await qtyInput.fill('9999');
  await expect(page.getByText('More than Nisku has')).toBeVisible();
  await qtyInput.fill('1');
  await page.getByLabel('Note (optional)').fill('E2E transfer');
  await page.getByRole('button', { name: 'Move stock' }).click();

  await expect(page).toHaveURL(/\/stock\/transfers\/[0-9a-f-]+$/);
  await expect(page.getByRole('heading', { name: /Transfer #\d+/ })).toBeVisible();
  await expect(page.getByTestId('transfer-route')).toContainText('Nisku');
  await expect(page.getByTestId('transfer-route')).toContainText('Leduc');
  await expect(page.getByTestId('transfer-line')).toContainText(code);

  await page.getByTestId('transfer-line').click();
  const movements = page.getByTestId('stock-movement');
  await expect(movements.filter({ hasText: 'Sent to Leduc' }).first()).toBeVisible();
  await expect(movements.filter({ hasText: 'Received from Nisku' }).first()).toBeVisible();

  // Put the demo stock back with a transfer the other way.
  const itemId = page.url().split('/').pop()!;
  const me = (await (await page.request.get('/api/auth/me')).json()) as { locations: { id: string; name: string }[] };
  const id = (name: string) => me.locations.find((l) => l.name === name)!.id;
  const back = await page.request.post('/api/stock/transfers', {
    headers: HEADERS,
    data: { fromLocationId: id('Leduc'), toLocationId: id('Nisku'), lines: [{ itemId, quantity: '1' }], note: 'Undo E2E transfer' },
  });
  expect(back.status()).toBe(201);
});

test('a manager of one location is told to view all locations to move stock', async ({ page }, info) => {
  test.skip(info.project.name === 'ipad', 'Same check on both sizes; once is enough');
  await login(page, 'manager.nisku@example.com');
  await page.goto('/stock/transfers');
  await expect(page.getByRole('heading', { name: 'Transfers' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Move stock' })).toHaveCount(0);
});
