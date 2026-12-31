import { expect, test, type Page } from '@playwright/test';

const PASSWORD = 'Password123!';

async function login(page: Page, email: string) {
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login/);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

test('wrong password shows an error', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('owner@example.com');
  await page.getByLabel('Password').fill('not-the-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('Email or password is incorrect')).toBeVisible();
});

test('owner signs in, switches location and signs out', async ({ page }) => {
  await login(page, 'owner@example.com');
  await expect(page.getByRole('heading', { name: /Hello, Olivia/ })).toBeVisible();
  await page.getByTestId('location-switcher').click();
  await page.getByRole('menuitem', { name: /Leduc/ }).click();
  await expect(page.getByTestId('location-switcher')).toContainText('Leduc');
  await page.goto('/settings/users');
  await expect(page.getByTestId('user-row')).toHaveCount(5);
  await page.getByTestId('user-menu').click();
  await page.getByTestId('logout').click();
  await expect(page).toHaveURL(/\/login/);
});

test('manager only sees their own location and staff', async ({ page }) => {
  await login(page, 'manager.nisku@example.com');
  await expect(page.getByTestId('location-current')).toContainText('Nisku');
  await page.goto('/settings/users');
  await expect(page.getByTestId('user-row').first()).toBeVisible();
  await expect(page.getByText('tech2@example.com')).toHaveCount(0);
});

test('shared iPad: technician unlocks with a PIN and locks again', async ({ page }) => {
  await login(page, 'ipad.nisku@example.com');
  await expect(page.getByRole('heading', { name: "Who's working?" })).toBeVisible();
  await page.getByRole('button', { name: 'Tara Technician' }).click();
  for (const d of '1111') await page.getByRole('button', { name: d, exact: true }).click();
  await page.getByRole('button', { name: 'Unlock' }).click();
  await expect(page.getByRole('heading', { name: /Hello, Tara/ })).toBeVisible();
  await page.getByTestId('device-lock').click();
  await expect(page.getByRole('heading', { name: "Who's working?" })).toBeVisible();
});

test('shared iPad locks itself after 15 minutes without a tap, even on Today', async ({ page }) => {
  await page.clock.install();
  await login(page, 'ipad.nisku@example.com');
  await page.getByRole('button', { name: 'Tara Technician' }).click();
  for (const d of '1111') await page.getByRole('button', { name: d, exact: true }).click();
  await page.getByRole('button', { name: 'Unlock' }).click();
  await expect(page.getByRole('heading', { name: /Hello, Tara/ })).toBeVisible();
  await page.goto('/today');
  await expect(page.getByRole('heading', { name: 'Today' })).toBeVisible();

  // A tap at 10 minutes keeps it open; 16 quiet minutes after that lock it.
  await page.clock.fastForward('10:00');
  await page.getByRole('heading', { name: 'Today' }).click();
  await page.clock.fastForward('10:00');
  await expect(page.getByRole('heading', { name: 'Today' })).toBeVisible();
  await page.clock.fastForward('06:00');
  await expect(page.getByRole('heading', { name: "Who's working?" })).toBeVisible();
});

test('after signing in, a link to another website is ignored', async ({ page }) => {
  await page.goto('/login?next=%2F%5Cexample.org');
  await page.getByLabel('Email').fill('owner@example.com');
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  expect(page.url()).not.toContain('example.org');
});
