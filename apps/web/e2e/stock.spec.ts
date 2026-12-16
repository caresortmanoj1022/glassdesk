import { expect, test } from '@playwright/test';

test('manager receives stock on a part and takes it back out', async ({ page }, info) => {
  // Desktop and iPad runs go in parallel: each uses its own part so the counts do not mix.
  const code = info.project.name === 'ipad' ? 'GD-PRM-7001' : 'GD-URE-5001';
  await page.goto('/login');
  await page.getByLabel('Email').fill('manager.nisku@example.com');
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard/);

  await page.getByRole('link', { name: 'Stock' }).first().click();
  await expect(page).toHaveURL(/\/stock$/);
  await page.getByLabel('Search stock').fill(code);
  await expect(page.getByTestId('stock-row')).toHaveCount(1);
  await page.getByTestId('stock-row').click();
  await expect(page.getByRole('heading', { name: code })).toBeVisible();

  const level = page.getByTestId('stock-level').first();
  const before = Number((await level.locator('p').nth(1).textContent())!.trim());

  await page.getByRole('button', { name: 'Adjust stock' }).click();
  let dialog = page.getByRole('dialog');
  await dialog.getByLabel('Reason').selectOption('RECEIVED');
  await dialog.getByLabel('Quantity added').fill('2');
  await dialog.getByLabel('Cost of one unit').fill('19.25');
  await dialog.getByLabel('Note (optional)').fill('E2E delivery');
  await expect(dialog.getByTestId('stock-preview')).toContainText(`→ ${before + 2}`);
  await dialog.getByRole('button', { name: 'Save' }).click();
  await expect(dialog).toBeHidden();
  await expect(level.locator('p').nth(1)).toHaveText(String(before + 2));
  await expect(page.getByTestId('stock-movement').first()).toContainText('Received');
  await expect(page.getByTestId('stock-movement').first()).toContainText('+2');

  await page.getByRole('button', { name: 'Adjust stock' }).click();
  dialog = page.getByRole('dialog');
  await dialog.getByLabel('Reason').selectOption('DAMAGED');
  await dialog.getByLabel('Quantity taken out').fill('2');
  await dialog.getByRole('button', { name: 'Save' }).click();
  await expect(dialog).toBeHidden();
  await expect(level.locator('p').nth(1)).toHaveText(String(before));
  await expect(page.getByTestId('stock-movement').first()).toContainText('Damaged or broken');

  await page.getByRole('button', { name: 'Low-stock level' }).click();
  await expect(page.getByRole('dialog').getByLabel('Warn at')).toHaveValue(/\d/);
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();
});

test('technician sees stock but cannot change it', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('tech1@example.com');
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard|\/today/);
  await page.goto('/stock');
  await page.getByTestId('stock-row').first().click();
  await expect(page.getByTestId('stock-level').first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Adjust stock' })).toHaveCount(0);
});
