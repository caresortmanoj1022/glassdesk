import { expect, test, type Page } from '@playwright/test';

// pnpm dev:e2e sets fake QuickBooks app keys, so connecting starts but never reaches Intuit here.
const HEADERS = { 'x-glassdesk-client': 'web' };

async function login(page: Page, email: string, password = 'Password123!') {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

test('owner chooses how shops use QuickBooks and starts connecting', async ({ page }) => {
  await login(page, 'owner@example.com');
  expect((await page.request.put('/api/quickbooks/mode', { headers: HEADERS, data: { mode: 'ONE_COMPANY' } })).status()).toBe(200);

  await page.goto('/settings');
  await page.getByRole('link', { name: /QuickBooks/ }).click();
  await expect(page.getByRole('heading', { name: 'QuickBooks', exact: true })).toBeVisible();
  await expect(page.getByText('Test company (sandbox)')).toBeVisible();

  // One company per shop: each shop gets its own Connect button.
  await page.getByRole('radio', { name: /separate QuickBooks company for each shop/ }).check();
  await expect(page.getByRole('heading', { name: 'Nisku' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Connect QuickBooks' })).toHaveCount(2);
  await page.getByRole('radio', { name: /One QuickBooks company for all shops/ }).check();
  await expect(page.getByRole('button', { name: 'Connect QuickBooks' })).toHaveCount(1);

  // Connecting sends the browser to Intuit; stand in for it and say "no".
  await page.route('https://appcenter.intuit.com/**', async (route) => {
    const url = new URL(route.request().url());
    expect(url.searchParams.get('client_id')).toBe('e2e-client');
    const back = new URL(url.searchParams.get('redirect_uri')!);
    back.search = new URLSearchParams({ error: 'access_denied', state: url.searchParams.get('state')! }).toString();
    await route.fulfill({ status: 302, headers: { location: back.toString() } });
  });
  await page.getByRole('button', { name: 'Connect QuickBooks' }).click();
  await expect(page).toHaveURL(/\/settings\/quickbooks\?error=denied/);
  await expect(page.getByText('QuickBooks access was not allowed.')).toBeVisible();
  await page.getByRole('button', { name: 'Dismiss' }).click();
  await expect(page.getByText('QuickBooks access was not allowed.')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Connect QuickBooks' })).toBeEnabled();
});

test('managers have no QuickBooks settings', async ({ page }) => {
  await login(page, 'manager.nisku@example.com');
  await page.goto('/settings');
  await expect(page.getByRole('link', { name: /Activity log/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /QuickBooks/ })).toHaveCount(0);
  expect((await page.request.get('/api/quickbooks')).status()).toBe(403);
});
