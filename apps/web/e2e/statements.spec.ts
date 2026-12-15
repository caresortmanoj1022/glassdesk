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
