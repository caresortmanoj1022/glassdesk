import { expect, test, type Page } from '@playwright/test';

async function login(page: Page, email: string) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

test('manager views the calendar, switches views and opens an appointment', async ({ page, hasTouch }) => {
  await login(page, 'manager.nisku@example.com');
  await page.goto('/calendar');
  await expect(page.getByRole('heading', { name: 'Calendar' })).toBeVisible();
  await page.getByRole('tab', { name: 'Week' }).click();
  await expect(page.getByTestId('calendar-event').first()).toBeVisible();

  await page.getByRole('tab', { name: 'Month' }).click();
  await expect(page.getByTestId('calendar-event').first()).toBeVisible();
  await page.getByRole('tab', { name: 'Week' }).click();

  // Next week is all future work, so it can be rescheduled from the detail panel.
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  // Overlapping appointments cover each other's middle, so aim at the top-left corner, which always shows.
  const first = page.getByTestId('calendar-event').first();
  const corner = { position: { x: 6, y: 6 } };
  await (hasTouch ? first.tap(corner) : first.click(corner));
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText('Work')).toBeVisible();
  await expect(dialog.getByText('Total')).toBeVisible();
  await dialog.getByLabel('Start').fill('10:00');
  await dialog.getByLabel('End').fill('11:30');
  await dialog.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'updated' })).toBeVisible();
});

test('technician filter narrows the calendar', async ({ page }) => {
  await login(page, 'owner@example.com');
  await page.goto('/calendar');
  await page.getByRole('tab', { name: 'Month' }).click();
  await expect(page.getByTestId('calendar-event').first()).toBeVisible();
  await page.getByRole('button', { name: 'Unassigned' }).click();
  await expect(page.getByRole('button', { name: 'Unassigned' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Everyone' }).click();
  await expect(page.getByTestId('calendar-event').first()).toBeVisible();
});
