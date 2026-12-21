import { expect, test, type Page } from '@playwright/test';

async function login(page: Page, email: string) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

test('manager invoices a completed job, downloads the PDF and voids it', async ({ page }) => {
  await login(page, 'manager.nisku@example.com');
  await page.goto('/jobs');
  await page.getByRole('button', { name: 'Completed', exact: true }).click();
  // Jobs flagged "PO missing" can't be invoiced yet.
  const row = page.getByTestId('job-row').filter({ hasText: 'Completed' }).filter({ hasNotText: 'PO missing' }).first();
  await row.click();
  const total = ((await page.locator('dt', { hasText: /^Total$/ }).locator('xpath=following-sibling::dd[1]').textContent()) ?? '').trim();

  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Create invoice' }).click();
  await expect(page).toHaveURL(/\/invoices\/[0-9a-f-]{36}$/);
  const paper = page.getByTestId('invoice-paper');
  await expect(paper.getByRole('heading', { name: 'INVOICE' })).toBeVisible();
  await expect(paper.getByTestId('invoice-line').first()).toBeVisible();
  await expect(page.getByTestId('invoice-total')).toHaveText(total);
  await expect(page.getByRole('button', { name: 'Print', exact: true })).toBeVisible();

  // The server-made PDF downloads with the invoice number in its name.
  const number = (await page.getByRole('heading', { level: 1 }).textContent())!.match(/#(\d+)/)![1];
  const downloading = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download PDF' }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe(`invoice-${number}.pdf`);
  const stream = await download.createReadStream();
  const head = await new Promise<string>((resolve) => stream.once('data', (c: Buffer) => resolve(c.subarray(0, 5).toString())));
  expect(head).toBe('%PDF-');

  await page.getByRole('button', { name: 'Void' }).click();
  await page.getByLabel('Reason').fill('Test invoice (e2e)');
  await page.getByRole('button', { name: 'Void invoice' }).click();
  await expect(page.getByText(/Voided .*Test invoice \(e2e\)/)).toBeVisible();

  await page.getByRole('link', { name: /^Job #/ }).click();
  await expect(page.getByRole('button', { name: 'Create invoice' })).toBeVisible();
});

test('invoices list filters by status', async ({ page }) => {
  await login(page, 'manager.nisku@example.com');
  await page.goto('/invoices');
  await expect(page.getByRole('heading', { name: 'Invoices' })).toBeVisible();
  await expect(page.getByTestId('invoice-row').first()).toBeVisible();
  await page.getByRole('button', { name: 'Paid', exact: true }).click();
  await expect(page.getByTestId('invoice-row').first()).toContainText('Paid');
});
