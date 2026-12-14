import { expect, test, type Page } from '@playwright/test';

async function login(page: Page, email: string, password = 'Password123!') {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

async function openUnpaidInvoice(page: Page) {
  await page.goto('/invoices');
  await page.getByRole('button', { name: 'Unpaid', exact: true }).click();
  await page.getByTestId('invoice-row').first().click();
  await expect(page.getByTestId('invoice-paper')).toBeVisible();
}

test('manager records a payment on an invoice, then voids it', async ({ page }) => {
  await login(page, 'manager.nisku@example.com');
  await openUnpaidInvoice(page);
  const url = page.url();

  await page.getByRole('button', { name: 'Record payment' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByTestId('pay-invoice')).toHaveCount(1);
  // The amount starts at what is owing, all of it applied to this invoice.
  await expect(dialog.getByLabel('Amount received')).not.toHaveValue('');
  await dialog.getByLabel('Method').selectOption('E_TRANSFER');
  await dialog.getByLabel('Reference (optional)').fill('E2E-PAY');
  await dialog.getByRole('button', { name: 'Save payment' }).click();
  await expect(dialog).toBeHidden();

  await expect(page.getByText('Paid', { exact: true }).first()).toBeVisible();
  const payment = page.getByTestId('invoice-payment').filter({ hasText: 'E2E-PAY' }).filter({ hasNotText: /· void/ });
  await expect(payment).toBeVisible();
  await expect(page.getByRole('button', { name: 'Record payment' })).toHaveCount(0);

  await payment.getByRole('button', { name: 'Void payment' }).click();
  await page.getByLabel('Reason').fill('Test payment (e2e)');
  await page.getByRole('button', { name: 'Void payment' }).last().click();
  await expect(page.getByRole('button', { name: 'Record payment' })).toBeVisible();
  expect(page.url()).toBe(url);
});

test('paying more than is owing shows the rest as credit', async ({ page }) => {
  await login(page, 'manager.nisku@example.com');
  await openUnpaidInvoice(page);
  await page.getByRole('button', { name: 'Record payment' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByTestId('pay-invoice')).toHaveCount(1);
  const owing = await dialog.getByLabel('Amount received').inputValue();
  await dialog.getByLabel('Amount received').fill((Number(owing) + 50).toFixed(2));
  await expect(dialog.getByTestId('pay-credit')).toHaveText('$50.00');
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(dialog).toBeHidden();
});

test('owner viewing all locations chooses where a payment was received', async ({ page }) => {
  // E2E_OWNER_PASSWORD lets a local run use an owner whose password was changed after seeding.
  await login(page, 'owner@example.com', process.env.E2E_OWNER_PASSWORD ?? 'Password123!');
  await page.getByTestId('location-switcher').click();
  await page.getByRole('menuitem', { name: 'All locations' }).click();
  await expect(page.getByTestId('location-switcher')).toContainText('All locations');

  await openUnpaidInvoice(page);
  await page.getByRole('button', { name: 'Record payment' }).click();
  const dialog = page.getByRole('dialog');
  // Paying one invoice starts at that invoice's shop, and the choice can be changed.
  const where = dialog.getByLabel('Received at');
  await expect(where).not.toHaveValue('');
  await where.selectOption('');
  await dialog.getByRole('button', { name: 'Save payment' }).click();
  await expect(dialog.getByText('Choose the location that received the payment')).toBeVisible();
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(dialog).toBeHidden();
});
