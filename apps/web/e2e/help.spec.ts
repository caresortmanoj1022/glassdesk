import { expect, test, type Page } from '@playwright/test';

async function login(page: Page, email: string) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

test('the help button answers a question and opens the screen it names', async ({ page }) => {
  await login(page, 'manager.nisku@example.com');
  await page.goto('/invoices');

  await page.getByRole('button', { name: 'Help: ask how to do something' }).click();
  const panel = page.getByRole('dialog', { name: 'Help' });
  // Starter questions fit the screen the person is on.
  await expect(panel.getByRole('button', { name: 'How do I record a payment?' })).toBeVisible();

  await panel.getByLabel('Your question').fill('customer paid three invoices with one cheque');
  await panel.getByRole('button', { name: 'Ask' }).click();
  const answer = panel.getByTestId('help-answer').first();
  await expect(answer).toContainText('Receive payment');

  await panel.getByLabel('Your question').fill('zebra crossing');
  await page.keyboard.press('Enter');
  await expect(panel.getByTestId('help-answer').last()).toContainText('couldn’t find that');

  await answer.getByRole('link', { name: 'Open Customers' }).click();
  await expect(page).toHaveURL(/\/customers$/);
  await expect(panel).toBeHidden();
});

test('a technician is told when a question is about something their role can’t do', async ({ page }) => {
  await login(page, 'tech1@example.com');
  await page.getByRole('button', { name: 'Help: ask how to do something' }).click();
  const panel = page.getByRole('dialog', { name: 'Help' });
  await panel.getByLabel('Your question').fill('how do I record a payment');
  await page.keyboard.press('Enter');
  await expect(panel.getByTestId('help-answer').last()).toContainText('needs access your role doesn’t have');

  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
});
