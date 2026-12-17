import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';

async function login(page: Page, email: string, password = 'Password123!') {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

test('a manager downloads their jobs for a date range as a spreadsheet', async ({ page }) => {
  await login(page, 'manager.nisku@example.com');
  await page.goto('/reports');
  await expect(page.getByText('Jobs and payments are for Nisku')).toBeVisible();

  // A backwards range can't be downloaded.
  await page.getByLabel('From', { exact: true }).fill('2026-12-31');
  await page.getByLabel('To', { exact: true }).fill('2026-12-01');
  await expect(page.getByText('The end date is before the start date.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Download jobs' })).toBeDisabled();

  await page.getByLabel('From', { exact: true }).fill('2026-01-01');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'Download jobs' }).click()]);
  expect(download.suggestedFilename()).toBe('jobs-NIS-from-2026-01-01-to-2026-12-01.csv');
  const text = (await readFile((await download.path())!, 'utf8')).replace(/^\uFEFF/, '');
  const lines = text.split('\r\n').filter(Boolean);
  expect(lines[0]).toMatch(/^Job #,Status,Location,Customer,Vehicle,/);
  // Every job is Nisku's (cells can hold quoted commas, so only the start of each row is checked).
  for (const line of lines.slice(1)) expect(line).toMatch(/^\d+,[A-Za-z ]+,NIS,/);

  const [customers] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'Download customers' }).click()]);
  expect(customers.suggestedFilename()).toBe('customers.csv');
});

test('technicians have no reports or exports', async ({ page }) => {
  await login(page, 'tech1@example.com');
  await expect(page.getByRole('link', { name: 'Reports' })).toHaveCount(0);
  const res = await page.request.get('/api/exports/jobs.csv');
  expect(res.status()).toBe(403);
});
