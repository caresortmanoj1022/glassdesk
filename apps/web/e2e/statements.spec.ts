import { expect, test } from '@playwright/test';

test('manager opens a business customer statement and moves between months', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('manager.nisku@example.com');
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard/);

  await page.goto('/customers');
  await page.getByLabel('Search customers').fill('Leduc Oilfield');
  await page.getByTestId('customer-row').first().click();
  await page.getByRole('link', { name: 'Statement' }).click();

  const paper = page.getByTestId('statement-paper');
  await expect(paper).toBeVisible();
  await expect(paper.getByRole('heading', { name: 'STATEMENT' })).toBeVisible();
  // The amount due is the closing balance of the activity table.
  await expect(page.getByTestId('statement-due')).toHaveText((await page.getByTestId('statement-closing').textContent())!.trim());
  await expect(page.getByRole('button', { name: 'Next month' })).toBeDisabled();

  await page.getByRole('button', { name: 'Previous month' }).click();
  await expect(page).toHaveURL(/month=\d{4}-\d{2}/);
  await expect(paper.getByText('Balance brought forward')).toBeVisible();
  await expect(page.getByTestId('statement-aging')).toContainText('Over 90 days');
  await expect(page.getByRole('button', { name: 'Print or save PDF' })).toBeEnabled();
});

test('manager prints every business account statement for the month in one go', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('manager.nisku@example.com');
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard/);

  await page.goto('/invoices');
  await page.getByRole('link', { name: 'Monthly statements' }).click();
  await expect(page.getByRole('heading', { name: 'Monthly statements' })).toBeVisible();
  // Last month is complete, and the seed has business accounts with unpaid invoices by then.
  await page.getByRole('button', { name: 'Previous month' }).click();
  await expect(page).toHaveURL(/\/invoices\/statements\?month=\d{4}-\d{2}/);
  const accounts = page.getByTestId('statement-account');
  await expect(accounts.first()).toBeVisible();
  const count = await accounts.count();
  await expect(page.getByRole('button', { name: `Print all (${count})` })).toBeEnabled();

  // On paper the list is hidden and each account gets its own statement.
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('heading', { name: 'Monthly statements' })).toBeHidden();
  await expect(page.getByTestId('statement-paper')).toHaveCount(count);
  await expect(page.getByTestId('statement-paper').first()).toBeVisible();
  await page.emulateMedia({ media: 'screen' });

  // Each row opens that account's statement for the same month.
  const name = (await accounts.first().locator('span.font-medium').textContent())!.trim();
  const month = new URL(page.url()).searchParams.get('month');
  await accounts.first().click();
  await expect(page).toHaveURL(new RegExp(`/customers/[0-9a-f-]{36}/statement\\?month=${month}$`));
  await expect(page.getByTestId('statement-paper')).toContainText(name);
});
