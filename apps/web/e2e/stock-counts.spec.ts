import { expect, test, type Page } from '@playwright/test';

const HEADERS = { 'x-glassdesk-client': 'web' };

// The tests share a location's one open count, so run them one after another.
test.describe.configure({ mode: 'serial' });

interface CountSummary {
  id: string;
  status: string;
  locationId: string;
  locationName: string;
}

async function login(page: Page, email: string, password = 'Password123!') {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

/** A failed earlier run may have left a count open, and only one may be open per location. */
async function cancelOpenCounts(page: Page, locationName: string) {
  const counts = (await (await page.request.get('/api/stock/counts?status=OPEN')).json()) as CountSummary[];
  for (const c of counts.filter((x) => x.locationName === locationName)) {
    await page.request.post(`/api/stock/counts/${c.id}/cancel`, { headers: HEADERS, data: {} });
  }
}

test('count the shelf, post the difference, and see it in the part history', async ({ page }, info) => {
  // Desktop and iPad runs go in parallel: each counts its own location and part.
  const ipad = info.project.name === 'ipad';
  const code = ipad ? 'GD-MLD-4001' : 'GD-CLIP-6001';
  const locationName = ipad ? 'Leduc' : 'Nisku';
  if (ipad) {
    // The owner viewing all locations picks which shop to count.
    await login(page, 'owner@example.com', process.env.E2E_OWNER_PASSWORD ?? 'Password123!');
    await page.getByTestId('location-switcher').click();
    await page.getByRole('menuitem', { name: 'All locations' }).click();
    await expect(page.getByTestId('location-switcher')).toContainText('All locations');
  } else {
    await login(page, 'manager.nisku@example.com');
  }
  await cancelOpenCounts(page, locationName);

  await page.goto('/stock');
  await page.getByRole('link', { name: 'Stock counts' }).click();
  await expect(page).toHaveURL(/\/stock\/counts$/);
  await page.getByRole('button', { name: 'Start a count' }).click();
  const dialog = page.getByRole('dialog');
  if (ipad) {
    await dialog.getByRole('button', { name: 'Start count' }).click();
    await expect(dialog.getByText('Choose the location to count')).toBeVisible();
    await dialog.getByLabel('Location').selectOption({ label: locationName });
  }
  await dialog.getByLabel('Note (optional)').fill('E2E count');
  await dialog.getByRole('button', { name: 'Start count' }).click();
  await expect(page).toHaveURL(/\/stock\/counts\/[0-9a-f-]+$/);
  await expect(page.getByRole('heading', { name: /Count #\d+/ })).toContainText('Counting');
  const countUrl = page.url();

  await page.getByLabel('Search parts').fill(code);
  const line = page.getByTestId('count-line');
  await expect(line).toHaveCount(1);
  const inSystem = Number((await line.locator('span.w-20 > span').last().textContent())!.trim());
  const input = line.getByLabel(`Counted ${code}`);
  await input.fill(String(inSystem + 1));
  await input.press('Enter');
  await expect(line.getByTestId('count-difference')).toContainText('+1');
  await expect(page.getByTestId('count-progress')).toContainText('1');

  await page.getByLabel('Search parts').fill('');
  await page.getByRole('button', { name: 'Differences' }).click();
  await expect(page.getByTestId('count-line')).toHaveCount(1);

  // The count is saved on the server: it survives a reload.
  await page.reload();
  await page.getByLabel('Search parts').fill(code);
  await expect(page.getByLabel(`Counted ${code}`)).toHaveValue(String(inSystem + 1));

  await page.getByRole('button', { name: 'Post count' }).click();
  const post = page.getByRole('dialog');
  await expect(post.getByTestId('post-summary')).toContainText('1 part changes');
  await post.getByRole('button', { name: 'Post count' }).click();
  await expect(post).toBeHidden();
  await expect(page.getByRole('heading', { name: /Count #\d+/ })).toContainText('Posted');
  await expect(page.getByLabel(`Counted ${code}`)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Post count' })).toHaveCount(0);

  // The part's history shows the count, and links back to it.
  await page.goto('/stock');
  await page.getByLabel('Search stock').fill(code);
  await expect(page.getByTestId('stock-row')).toHaveCount(1);
  await page.getByTestId('stock-row').click();
  const first = page.getByTestId('stock-movement').first();
  await expect(first).toContainText('Stock count');
  await expect(first).toContainText('+1');
  await first.getByRole('link', { name: /Count #\d+/ }).click();
  await expect(page).toHaveURL(countUrl);

  // Put the demo stock back the way it was.
  const count = (await (await page.request.get(countUrl.replace(/.*\/stock\/counts\//, '/api/stock/counts/'))).json()) as CountSummary & {
    lines: { itemId: string; code: string }[];
  };
  const itemId = count.lines.find((l) => l.code === code)!.itemId;
  const undo = await page.request.post('/api/stock/adjustments', {
    headers: HEADERS,
    data: { itemId, locationId: count.locationId, reason: 'CORRECTION', quantity: '-1', note: 'Undo E2E count' },
  });
  expect(undo.status()).toBe(201);
});

test('a count can be cancelled without changing stock; technicians only look', async ({ browser }, info) => {
  test.skip(info.project.name === 'ipad', 'Uses the Nisku count, which the desktop run owns');
  const page = await browser.newPage();
  await login(page, 'manager.nisku@example.com');
  await cancelOpenCounts(page, 'Nisku');
  await page.goto('/stock/counts');
  await page.getByRole('button', { name: 'Start a count' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Start count' }).click();
  await expect(page).toHaveURL(/\/stock\/counts\/[0-9a-f-]+$/);
  const countUrl = page.url();

  const tech = await browser.newPage();
  await login(tech, 'tech1@example.com');
  await tech.goto(countUrl);
  await expect(tech.getByRole('heading', { name: /Count #\d+/ })).toContainText('Counting');
  await expect(tech.getByText('Only a manager can enter counts')).toBeVisible();
  await expect(tech.getByRole('textbox', { name: /^Counted / })).toHaveCount(0);
  await expect(tech.getByRole('button', { name: 'Post count' })).toHaveCount(0);

  // Anyone looking can print the paper sheet: the parts and blank boxes, not the screen.
  await expect(tech.getByRole('button', { name: 'Print count sheet' })).toBeEnabled();
  await tech.emulateMedia({ media: 'print' });
  const sheet = tech.getByTestId('count-sheet');
  await expect(sheet).toBeVisible();
  await expect(sheet).toContainText(/Stock count #\d+ · Nisku/);
  await expect(tech.getByTestId('count-sheet-line').first()).toBeVisible();
  await expect(sheet).not.toContainText('In system');
  await expect(tech.getByTestId('count-progress')).toBeHidden();
  await tech.screenshot({ path: info.outputPath('count-sheet.png'), fullPage: true });
  await tech.emulateMedia({ media: 'screen' });

  await page.getByRole('button', { name: 'Cancel count' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel count' }).click();
  await expect(page.getByRole('heading', { name: /Count #\d+/ })).toContainText('Cancelled');
  await page.goto('/stock/counts');
  await expect(page.getByTestId('count-row').first()).toContainText('Cancelled');
});
