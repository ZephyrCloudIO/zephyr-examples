import { expect, test, type Page } from '@playwright/test';

type Remote = { alias: string; entry: string };
let catalog: string;
let checkout: string;

test.beforeAll(async ({ request, baseURL }) => {
  const manifest = await request.get('/mf-manifest.json', { maxRetries: 2 });
  expect(manifest.ok()).toBeTruthy();
  const { remotes }: { remotes: Remote[] } = await manifest.json();
  const origin = (name: string) => new URL(remotes.find(r => r.alias === name)!.entry).origin;
  catalog = origin('catalog');
  checkout = origin('checkout');
  expect(new Set([catalog, checkout, new URL(baseURL!).origin]).size).toBe(3);
  for (const url of [catalog, checkout]) {
    if (baseURL?.startsWith('https:')) expect(url).toMatch(/^https:/);
    await expect
      .poll(
        async () =>
          request
            .get(url + '/remoteEntry.js')
            .then(r => r.ok())
            .catch(() => false),
        { timeout: 60000, message: url }
      )
      .toBe(true);
  }
});

test.beforeEach(async ({ page, baseURL }) => {
  if (baseURL?.startsWith('https:')) {
    page.on('request', req => {
      expect(new URL(req.url()).hostname).not.toMatch(/^(localhost|127\.|\[::1\]|0\.0\.0\.0)/);
    });
  }
});

async function checkLayout(page: Page) {
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    .toBe(true);
  await expect
    .poll(() =>
      page.evaluate(() =>
        Array.from(document.images).every(
          image => image.loading === 'lazy' || image.naturalWidth > 0
        )
      )
    )
    .toBe(true);
}

test('loads each remote on demand and keeps the cart through navigation', async ({ page }) => {
  const entries: string[] = [];
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    const url = new URL(response.url());
    if (response.ok() && url.pathname === '/remoteEntry.js') entries.push(url.origin);
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.locator('.photo')).toHaveAttribute('src', /hoodie-back/);
  await checkLayout(page);
  expect(entries).toEqual([]);
  await page.getByRole('button', { name: 'Boundaries' }).click();
  await page.getByText('Shop the Drop').click();
  await expect(page.locator('.card')).toHaveCount(6);
  await expect(page.locator('.inspectbar')).toContainText('catalog/ProductList');
  expect(entries).toEqual([catalog]);
  await page.getByRole('button', { name: 'Apparel' }).click();
  await expect(page.locator('.card')).toHaveCount(3);
  await page.getByLabel('Sort products').selectOption('1');
  await expect(page.locator('.card').first()).toContainText('Rolldown Studio Cap');
  await page.getByRole('searchbox').fill('hoodie');
  await expect(page.locator('.card')).toHaveCount(1);
  const filteredURL = page.url();
  await checkLayout(page);
  await page.locator('.card').click();
  await expect(page).toHaveURL(/\/products\/edge-hoodie$/);
  await expect(page.locator('.inspectbar')).toContainText('catalog/ProductDetail');
  await page.getByText('Product only').click();
  await expect(page.locator('.detail img')).toHaveAttribute('src', /07-edge-hoodie/);
  await checkLayout(page);
  await page.goBack();
  await expect(page).toHaveURL(filteredURL);
  await expect(page.getByRole('searchbox')).toHaveValue('hoodie');
  await page.goForward();
  await page.getByRole('button', { name: 'L', exact: true }).click();
  await page.getByText('Add to cart', { exact: false }).click();
  await expect(page.locator('.inspectbar')).toContainText('checkout/Checkout');
  await expect(page.locator('.total')).toContainText('$70.40');
  expect(entries).toEqual([catalog, checkout]);
  await page.getByLabel('Add one Edge Hoodie L').click();
  await expect(page.locator('.count')).toHaveText('2');
  await expect(page.locator('.total')).toContainText('$140.80');
  await checkLayout(page);
  await page.goBack();
  await expect(page.locator('.detail')).toBeVisible();
  await page.goForward();
  await page.reload();
  await expect(page.locator('.line')).toContainText('Size L');
  await expect(page.locator('.count')).toHaveText('2');
  await page.getByLabel('Remove one Edge Hoodie L').click();
  await page.getByText('Proceed to Checkout').click();
  await page.getByText('Place demo order · $70.40').click();
  await expect(page.getByRole('dialog')).toContainText('Demo order confirmed');
  await page.getByLabel('Close', { exact: true }).click();
  await expect(page.locator('.count')).toHaveText('0');
  await expect(page.getByText('Your cart is empty.')).toBeVisible();
  expect(errors).toEqual([]);
});

test('supports direct product links, empty results and missing products', async ({ page }) => {
  await page.goto('/products/field-jacket');
  await expect(page.getByRole('heading', { name: /Federation Field Jacket/i })).toBeVisible();
  await page.getByText('Back to products', { exact: false }).click();
  await page.getByRole('searchbox').fill('no matches');
  await page.getByText('Reset Filters').click();
  await expect(page.locator('.card')).toHaveCount(6);
  await page.goto('/products/missing');
  await expect(page.getByText('Page not found')).toBeVisible();
  await page.getByText('Back to products').click();
  await expect(page.locator('.card')).toHaveCount(6);
});

test('recovers after a checkout outage', async ({ page }) => {
  const entry = checkout + '/remoteEntry.js*';
  await page.route(entry, route => route.abort());
  await page.goto('/checkout');
  await expect(page.getByRole('alert')).toContainText('unavailable');
  await page.unroute(entry);
  await page.getByText('Try again').click();
  await expect(page.getByText('Your cart is empty.')).toBeVisible();
});

test('the remote previews run independently', async ({ page }) => {
  await page.goto(catalog + '/#/products');
  await expect(page.getByText('Catalog preview')).toBeVisible();
  await page.locator('.card').getByText('Edge Hoodie').click();
  await page.getByText('Add to cart', { exact: false }).click();
  await expect(page.locator('.total')).toContainText('$70.40');
  await page.goto(checkout);
  await page.getByText('Add Edge Hoodie').click();
  await expect(page.locator('.total')).toContainText('$70.40');
  await page.getByLabel('Remove one Edge Hoodie M').click();
  await expect(page.getByText('Your cart is empty.')).toBeVisible();
});
