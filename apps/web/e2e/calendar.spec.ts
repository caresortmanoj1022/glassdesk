import { expect, test, type Page } from '@playwright/test';
import { DateTime } from 'luxon';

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

/**
 * Opens the Day view three weeks out (past the seeded appointments, which run two weeks ahead),
 * on a day Nisku is open (the seed opens Monday to Saturday). The calendar's today is Edmonton's.
 */
async function openEmptyDay(page: Page) {
  await page.getByRole('tab', { name: 'Day' }).click();
  const today = DateTime.now().setZone('America/Edmonton').startOf('day');
  let ahead = 21;
  if (today.plus({ days: ahead }).weekday === 7) ahead += 1;
  for (let n = 0; n < ahead; n++) await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByTestId('calendar-title')).toHaveText(today.plus({ days: ahead }).toFormat('cccc dd/LL/yyyy'));
}

/** Taps the top of a half-hour slot (times snap to 15 minutes). */
async function tapSlot(page: Page, time: string) {
  const slot = page.locator(`td.fc-timegrid-slot-lane[data-time="${time}:00"]`);
  await slot.scrollIntoViewIfNeeded();
  const box = (await slot.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + 3);
  await page.mouse.down();
  await page.mouse.up();
}

test('tapping an empty slot starts a new job at that time, but not when the shop is closed', async ({ page }) => {
  await login(page, 'manager.nisku@example.com');
  await page.goto('/calendar');
  await openEmptyDay(page);

  // 6 pm is after closing (grey): nothing happens.
  await tapSlot(page, '18:00');
  await page.waitForTimeout(500);
  await expect(page).toHaveURL(/\/calendar$/);

  // 4:30 pm books up to closing time, not a full hour past it.
  await tapSlot(page, '16:30');
  await expect(page).toHaveURL(/\/jobs\/new\?.*start=16%3A30.*end=17%3A00/);
  await page.goBack();

  await openEmptyDay(page);
  await tapSlot(page, '15:00');
  await expect(page).toHaveURL(/\/jobs\/new\?.*start=15%3A00.*end=16%3A00/);
  await expect(page.getByLabel('Start')).toHaveValue('15:00');
  await expect(page.getByLabel('End')).toHaveValue('16:00');
  await expect(page.getByLabel('Date')).toHaveValue(/^\d{2}\/\d{2}\/\d{4}$/);

  // Typing a time outside the hours in the form is refused before saving.
  await page.getByLabel('Find customer').fill('Aspen');
  await page.getByTestId('customer-option').filter({ hasText: 'Aspen' }).first().click();
  await page.getByLabel('Start').fill('07:00');
  await page.getByLabel('End').fill('08:00');
  await page.getByRole('button', { name: 'Create job' }).click();
  await expect(page.getByText(/outside Nisku's opening hours/)).toBeVisible();
});
