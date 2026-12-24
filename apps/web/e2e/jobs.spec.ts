import { expect, test, type Page } from '@playwright/test';

async function login(page: Page, email: string) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

test('manager sees the price list but cannot change it', async ({ page }) => {
  await login(page, 'manager.nisku@example.com');
  await page.goto('/price-list');
  await expect(page.getByRole('heading', { name: 'Price list' })).toBeVisible();
  await expect(page.getByTestId('item-row').first()).toBeVisible();
  await expect(page.getByText('Only the owner can change prices.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Service', exact: true })).toHaveCount(0);
  await page.getByLabel('Search the price list').fill('chip');
  await expect(page.getByTestId('item-row').first()).toContainText(/chip/i);
  await page.getByRole('tab', { name: 'Price levels' }).click();
  await expect(page.getByTestId('price-level-row').first()).toBeVisible();
});

test('manager adds a new customer and vehicle while creating a job', async ({ page }) => {
  const last = `Walkin${Date.now()}`;
  await login(page, 'manager.nisku@example.com');
  await page.goto('/jobs/new');
  await page.getByLabel('Find customer').fill(last);
  await expect(page.getByText('No customers match.')).toBeVisible();

  await page.getByRole('button', { name: 'New customer' }).click();
  const customerDialog = page.getByRole('dialog', { name: 'New customer' });
  await customerDialog.getByLabel('First name').fill('Wendy');
  await customerDialog.getByLabel('Last name').fill(last);
  await customerDialog.getByLabel('Phone', { exact: true }).fill('780-555-0199');
  await customerDialog.getByRole('button', { name: 'Add customer' }).click();
  await expect(customerDialog).toBeHidden();
  await expect(page.getByTestId('picked-customer')).toContainText(last);

  await page.getByRole('button', { name: 'Add vehicle' }).click();
  const vehicleDialog = page.getByRole('dialog', { name: 'Add vehicle' });
  await vehicleDialog.getByLabel('Year').fill('2021');
  await vehicleDialog.getByLabel('Make').fill('Ford');
  await vehicleDialog.getByLabel('Model').fill('F-150');
  await vehicleDialog.getByRole('button', { name: 'Add vehicle' }).click();
  await expect(vehicleDialog).toBeHidden();
  await expect(page.getByLabel('Vehicle', { exact: true })).toHaveValue(/[0-9a-f-]{36}/);
  await expect(page.locator('#job-vehicle option:checked')).toContainText('2021 Ford F-150');

  await page.getByRole('button', { name: 'Custom line' }).click();
  await page.getByLabel('Line 1 description').fill('Rock chip repair');
  await page.getByLabel('Line 1 unit price').fill('49.00');
  await page.getByRole('button', { name: 'Create job' }).click();

  await expect(page).toHaveURL(/\/jobs\/[0-9a-f-]{36}$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(last);
  await expect(page.getByText('2021 Ford F-150')).toBeVisible();
});

test('manager creates a job from the price list, starts and completes it', async ({ page }) => {
  await login(page, 'manager.nisku@example.com');
  await page.goto('/jobs/new');
  await page.getByLabel('Find customer').fill('Aspen');
  await page.getByTestId('customer-option').filter({ hasText: 'Aspen' }).first().click();
  await expect(page.getByTestId('picked-customer')).toContainText('Aspen');

  await page.getByRole('button', { name: 'From price list' }).click();
  await page.getByLabel('Search the price list').fill('WS-STD');
  await page.getByTestId('item-option').filter({ hasText: 'WS-STD' }).first().click();
  await expect(page.getByTestId('job-line')).toHaveCount(1);
  await page.getByLabel('Line 1 quantity').fill('2');

  await page.getByLabel('PO number').fill('PO-E2E-1');
  await page.getByRole('button', { name: 'Create job' }).click();

  await expect(page).toHaveURL(/\/jobs\/[0-9a-f-]{36}$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Aspen');
  await expect(page.getByText('Quote', { exact: true }).first()).toBeVisible();
  await expect(page.getByTestId('job-line')).toContainText('Windshield replacement');

  await page.getByRole('button', { name: 'Start work' }).click();
  await expect(page.getByText('In progress', { exact: true }).first()).toBeVisible();
  await page.getByLabel('Add a note').fill('Old glass cracked on removal');
  await page.getByRole('button', { name: 'Add note' }).click();
  await expect(page.getByTestId('job-note')).toContainText('Old glass cracked');
  await page.getByRole('button', { name: 'Complete job' }).click();
  await expect(page.getByTestId('job-history')).toContainText('Completed');
  await expect(page.getByRole('button', { name: 'Edit' })).toHaveCount(0);

  await page.goto('/jobs');
  await page.getByLabel('Search jobs').fill('PO-E2E-1');
  await page.getByRole('button', { name: 'All', exact: true }).click();
  await expect(page.getByTestId('job-row').first()).toContainText('Aspen');
});
