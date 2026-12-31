import { expect, test, type Page } from '@playwright/test';

const PASSWORD = 'Password123!';

async function login(page: Page, email: string) {
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login/);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

test('search narrows the list and the type filter works', async ({ page }) => {
  await login(page, 'manager.nisku@example.com');
  await page.goto('/customers');
  const rows = page.getByTestId('customer-row');
  await expect(rows.first()).toBeVisible();
  const all = await rows.count();

  await page.getByRole('button', { name: 'Business', exact: true }).click();
  await expect(rows).not.toHaveCount(all);
  await expect(rows.first()).toContainText('Business');

  await page.getByRole('button', { name: 'All', exact: true }).click();
  await page.getByLabel('Search customers').fill('zzzz-no-such-customer');
  await expect(page.getByText(/No customers match/)).toBeVisible();
});

test('add a customer and a vehicle, see them on the customer page, then delete', async ({ page }) => {
  const last = `Testcase${Date.now()}`;
  await login(page, 'manager.nisku@example.com');
  await page.goto('/customers');
  await page.getByRole('button', { name: 'Add customer' }).click();
  await page.getByLabel('First name').fill('Erin');
  await page.getByLabel('Last name').fill(last);
  await page.getByLabel('Phone', { exact: true }).fill('780-555-0188');
  await page.getByRole('button', { name: 'Add customer' }).last().click();

  await expect(page).toHaveURL(/\/customers\/[0-9a-f-]{36}/);
  await expect(page.getByRole('heading', { name: `Erin ${last}` })).toBeVisible();
  await expect(page.getByText('No jobs at Nisku')).toBeVisible();

  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await page.getByLabel('Year').fill('2022');
  await page.getByLabel('Make').fill('Toyota');
  await page.getByLabel('Model').fill('RAV4');
  await page.getByLabel('VIN').fill('TOOSHORT');
  await page.getByRole('button', { name: 'Add vehicle' }).click();
  await expect(page.getByText(/A VIN has 17 letters and digits/)).toBeVisible();
  await page.getByLabel('VIN').fill('');
  await page.getByRole('button', { name: 'Add vehicle' }).click();
  await expect(page.getByTestId('vehicle-row')).toContainText('2022 Toyota RAV4');

  // The new customer can be found again from the list.
  await page.goto('/customers');
  await page.getByLabel('Search customers').fill(last);
  await expect(page.getByTestId('customer-row')).toHaveCount(1);
  await page.getByTestId('customer-row').click();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('Deleted', { exact: true })).toBeVisible();
});
