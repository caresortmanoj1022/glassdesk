import { formatCents, type SalesReportDto, type StockValueReportDto, type UnpaidReportDto } from '@glassdesk/shared';
import { expect, test, type Page } from '@playwright/test';

async function login(page: Page, email: string, password = 'Password123!') {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

test('a manager reads sales, unpaid invoices and stock value for their shop', async ({ page }) => {
  await login(page, 'manager.nisku@example.com');
  await page.getByRole('link', { name: 'Reports', exact: true }).first().click();
  await expect(page).toHaveURL(/\/reports$/);

  // Sales: this year, by month, matching what the API adds up.
  await page.getByRole('link', { name: /^Sales/ }).click();
  await expect(page.getByRole('button', { name: 'This month' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'This year' }).click();
  // The fields show DD/MM/YYYY; the API takes YYYY-MM-DD.
  const iso = (shown: string) => shown.split('/').reverse().join('-');
  const from = iso(await page.getByLabel('From', { exact: true }).inputValue());
  const to = iso(await page.getByLabel('To', { exact: true }).inputValue());
  const sales = (await (await page.request.get(`/api/reports/sales?from=${from}&to=${to}`)).json()) as SalesReportDto;
  await expect(page.getByTestId('sales-total')).toContainText(formatCents(sales.totals.totalCents));
  await expect(page.getByTestId('sales-by-period').locator('tbody tr')).toHaveCount(12);
  await expect(page.getByTestId('sales-by-location')).toHaveCount(0); // one shop only

  // A backwards range is caught before asking the server.
  await page.getByLabel('To', { exact: true }).fill(`31/12/${Number(from.slice(0, 4)) - 1}`);
  await expect(page.getByText('The end date is before the start date')).toBeVisible();

  // Unpaid invoices.
  await page.goto('/reports/unpaid');
  const unpaid = (await (await page.request.get('/api/reports/unpaid')).json()) as UnpaidReportDto;
  await expect(page.getByTestId('unpaid-total')).toContainText(formatCents(unpaid.balanceCents));
  await expect(page.getByTestId('unpaid-customer')).toHaveCount(unpaid.customers.length);
  if (unpaid.customers.length > 0) {
    const first = unpaid.customers[0]!;
    await page.getByTestId('unpaid-customer').first().locator('summary').click();
    await expect(page.getByRole('link', { name: `Statement for ${first.name}` })).toBeVisible();
    await expect(page.getByRole('link', { name: `#${first.invoices[0]!.number}`, exact: true })).toBeVisible();
  }

  // Stock value.
  await page.goto('/reports/stock-value');
  const stock = (await (await page.request.get('/api/reports/stock-value')).json()) as StockValueReportDto;
  await expect(page.getByTestId('stock-value-total')).toContainText(formatCents(stock.valueCents));
  await expect(page.getByTestId('stock-value-items').locator('tbody tr')).toHaveCount(Math.max(1, stock.items.length));
});

test('the owner sees each location side by side when viewing all', async ({ page }) => {
  await login(page, 'owner@example.com', process.env.E2E_OWNER_PASSWORD ?? 'Password123!');
  await page.getByTestId('location-switcher').click();
  await page.getByRole('menuitem', { name: 'All locations' }).click();
  await expect(page.getByTestId('location-switcher')).toContainText('All locations');

  await page.goto('/reports/sales');
  await page.getByRole('button', { name: 'This year' }).click();
  const rows = page.getByTestId('sales-by-location').locator('tbody tr');
  await expect(rows.last()).toContainText('All locations');
  expect(await rows.count()).toBeGreaterThanOrEqual(3); // two shops and the total
});
