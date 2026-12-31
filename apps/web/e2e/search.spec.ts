import { expect, test, type Page } from '@playwright/test';

async function login(page: Page, email: string) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

test('the dashboard says what each screen is for', async ({ page }) => {
  await login(page, 'manager.nisku@example.com');
  await expect(page.getByRole('link', { name: /Ordering.*Orders to your suppliers/ })).toBeVisible();
  await expect(page.getByText('Available')).toHaveCount(0);
});

test('the search box in the header finds a customer and opens them', async ({ page }) => {
  await login(page, 'manager.nisku@example.com');
  await page.goto('/jobs');

  // "/" jumps to the search box from anywhere (once the page has loaded, as for a person).
  const box = page.getByRole('combobox', { name: 'Search everything' });
  await expect(box).toBeVisible();
  await page.keyboard.press('/');
  await expect(box).toBeFocused();
  await box.fill('aspen valley');
  const results = page.getByRole('listbox', { name: 'Search results' });
  await expect(results.getByRole('group', { name: 'Customers' }).getByRole('option', { name: /Aspen Valley Motors/ })).toBeVisible();

  // Customers come after any matching jobs; open the first one.
  const option = results.getByRole('group', { name: 'Customers' }).getByRole('option').first();
  await option.click();
  await expect(page).toHaveURL(/\/customers\/[0-9a-f-]{36}$/);
  await expect(page.getByRole('heading', { name: 'Aspen Valley Motors' })).toBeVisible();
  await expect(box).toHaveValue('');

  await box.fill('zzqqxx');
  await expect(page.getByTestId('search-empty')).toHaveText('Nothing matches “zzqqxx”.');
  await box.press('Escape');
  await expect(page.getByTestId('search-empty')).toHaveCount(0);
});

test('a technician is not offered invoices in search', async ({ page }) => {
  await login(page, 'tech1@example.com');
  const box = page.getByRole('combobox', { name: 'Search everything' });
  await expect(box).toHaveAttribute('placeholder', 'Search jobs, customers, parts…');
  await box.fill('aspen');
  await expect(page.getByRole('listbox', { name: 'Search results' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Invoices' })).toHaveCount(0);
});
