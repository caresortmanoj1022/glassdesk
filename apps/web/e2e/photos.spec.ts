import { expect, test, type Page } from '@playwright/test';

async function login(page: Page, email: string) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

// Smallest valid PNG (1x1 pixel).
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

test('adds a photo to a job, views it and deletes it', async ({ page }, info) => {
  const caption = `Chip before repair (e2e ${info.project.name} ${Date.now()})`;
  await login(page, 'manager.nisku@example.com');
  await page.goto('/jobs');
  await page.getByTestId('job-row').first().click();
  await expect(page.getByRole('heading', { name: 'Photos' })).toBeVisible();

  await page.getByLabel('Caption (optional)').fill(caption);
  await page.getByTestId('photo-input').setInputFiles({ name: 'e2e.png', mimeType: 'image/png', buffer: PNG });
  const thumb = page.getByTestId('job-photo').filter({ has: page.getByRole('img', { name: caption }) });
  await expect(thumb).toHaveCount(1);

  await thumb.click();
  await expect(page.getByRole('dialog').getByRole('img', { name: caption })).toBeVisible();
  await page.getByRole('button', { name: 'Delete photo' }).click();
  await expect(thumb).toHaveCount(0);
});
