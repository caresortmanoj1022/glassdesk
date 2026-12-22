import { expect, test, type Page } from '@playwright/test';

async function login(page: Page, email: string, password = 'Password123!') {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

test('manager orders a part for a job, receives it in two deliveries and sees it in stock', async ({ page }, info) => {
  // Desktop and iPad runs go in parallel: each uses its own supplier and part.
  const ipad = info.project.name === 'ipad';
  const code = ipad ? 'GD-BG-3001' : 'GD-DG-2001';
  const supplier = `E2E Glass Supply ${info.project.name} ${Date.now()}`;
  await login(page, 'manager.nisku@example.com');

  // A supplier first.
  await page.goto('/ordering');
  await page.getByRole('link', { name: 'Suppliers' }).click();
  await page.getByRole('button', { name: 'Add supplier' }).click();
  await page.getByLabel('Name').fill(supplier);
  await page.getByLabel('Phone (optional)').fill('780-555-0100');
  await page.getByRole('dialog').getByRole('button', { name: 'Add supplier' }).click();
  await expect(page.getByTestId('supplier-row').filter({ hasText: supplier })).toBeVisible();

  // Order the part from a scheduled job's page.
  const jobs = (await (await page.request.get('/api/jobs?status=SCHEDULED')).json()) as { items: { id: string; number: number }[] };
  const job = jobs.items[ipad ? 1 : 0]!;
  await page.goto(`/jobs/${job.id}`);
  await page.getByRole('link', { name: 'Order parts' }).click();
  await expect(page.getByRole('heading', { name: `Order parts for job #${job.number}` })).toBeVisible();
  await page.getByLabel('Supplier', { exact: true }).selectOption({ label: supplier });
  await page.getByLabel('Add a part').fill(code);
  await page.getByRole('list', { name: 'Matching parts' }).getByRole('button', { name: new RegExp(code) }).click();
  await expect(page.getByLabel('For job')).toHaveValue(String(job.number));
  await page.getByLabel('Quantity').fill('2');
  await page.getByLabel('Cost each').fill('150.00');
  await page.getByLabel('Their part no.').fill(`SUP-${code}`);
  await expect(page.getByText('$300.00')).toBeVisible();
  await page.getByRole('button', { name: 'Save and place order' }).click();

  await expect(page).toHaveURL(/\/ordering\/[0-9a-f-]+$/);
  const heading = page.getByRole('heading', { name: /Order #\d+/ });
  await expect(heading).toContainText('Ordered');
  const number = (await heading.textContent())!.match(/#(\d+)/)![1];
  const line = page.getByTestId('order-line');
  await expect(line).toContainText(code);
  await expect(line).toContainText(`their no. SUP-${code}`);
  await expect(line).toContainText(`For job #${job.number}`);

  // First box: one of the two.
  await page.getByRole('button', { name: 'Receive delivery' }).click();
  await expect(page.getByLabel('Arrived')).toHaveValue('2');
  await page.getByLabel('Arrived').fill('1');
  await page.getByRole('button', { name: 'Receive into stock' }).click();
  await expect(heading).toContainText('Part received');
  await expect(page.getByTestId('order-line-received')).toHaveText('1 received');
  // Asking for more than is still to come is refused before saving.
  await page.getByRole('button', { name: 'Receive delivery' }).click();
  await page.getByLabel('Arrived').fill('5');
  await page.getByRole('button', { name: 'Receive into stock' }).click();
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText('Only 1 of');
  await page.getByLabel('Arrived').fill('1');
  await page.getByRole('button', { name: 'Receive into stock' }).click();
  await expect(heading).toContainText('Received');
  await expect(page.getByTestId('order-line-received')).toHaveText('All received');
  await expect(page.getByTestId('order-delivery')).toHaveCount(2);

  // The part's history shows both deliveries, linked to the order.
  await line.getByRole('link', { name: code }).click();
  await expect(page.getByTestId('stock-movement').filter({ hasText: `Order #${number}` })).toHaveCount(2);

  // The job shows the part as arrived.
  await page.goto(`/jobs/${job.id}`);
  await expect(page.getByTestId('job-part-on-order').filter({ hasText: `order #${number}` })).toContainText('2 arrived');
});

test('a technician has no Ordering menu and cannot read orders', async ({ page }, info) => {
  test.skip(info.project.name === 'ipad', 'Same check on both sizes; once is enough');
  await login(page, 'tech1@example.com');
  await expect(page.getByRole('link', { name: 'Ordering' })).toHaveCount(0);
  const res = await page.request.get('/api/purchase-orders');
  expect(res.status()).toBe(403);
});
