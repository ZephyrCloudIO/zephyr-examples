const { test, expect } = require('@playwright/test');

const { remotes } = require('../app1/module-federation.config');
let entry;

test.beforeAll(async ({ request }) => {
  if (process.env.STORE_URL) {
    const manifest = await request.get('/zephyr-manifest.json');
    const { dependencies } = await manifest.json();
    entry = dependencies.webpack_store_remote.remote_entry_url;
    expect(new URL(entry).protocol).toBe('https:');
    expect(new URL(entry).origin).not.toBe(new URL(process.env.STORE_URL).origin);
  } else {
    entry = remotes.webpack_store_remote.split('@')[1];
  }
  await expect
    .poll(
      () =>
        request
          .get(entry)
          .then(r => r.ok())
          .catch(() => false),
      { timeout: 25000 },
    )
    .toBe(true);
});

for (const width of [1440, 390]) {
  test(`shop across Webpack boundaries at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 880 });
    const errors = [];
    const scripts = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('request', request => {
      const { hostname } = new URL(request.url());
      if (process.env.STORE_URL && ['localhost', '127.0.0.1', '[::1]'].includes(hostname))
        errors.push(request.url());
    });
    page.on('requestfailed', request => errors.push(request.url()));
    page.on('response', response => {
      if (!response.ok()) errors.push(response.url());
      if (response.request().resourceType() === 'script')
        scripts.push(response.url().split('?')[0]);
    });
    await page.goto('/');
    const cards = page.locator('.card');
    await expect(cards).toHaveCount(6);
    expect(scripts).toContain(entry);
    await expect(page.locator('#cart .total')).toContainText('$160.00');
    await page.getByText('See How Remotes Compose').click();
    await expect(page.locator('#products .tag')).toHaveText('app2 · ./Catalog');
    await expect(page.locator('#cart .tag')).toBeVisible();
    await expect(page.locator('.hero .tag')).toBeVisible();
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await expect(page.locator('.photo')).toHaveAttribute('alt', /plain back/);
    await page.getByRole('button', { name: 'Apparel' }).click();
    await expect(cards).toHaveCount(3);
    await page.getByLabel('Sort products').selectOption('1');
    await expect(cards.first()).toContainText('Rolldown Studio Cap');
    await page.getByRole('searchbox').fill('missing');
    await page.getByText('Reset Filters').click();
    await expect(cards).toHaveCount(6);
    await page.getByRole('link', { name: 'Lookbook' }).click();
    await expect
      .poll(() => page.evaluate(() => [...document.images].every(image => image.naturalWidth > 0)))
      .toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.getByRole('button', { name: 'Edge Hoodie', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.locator('.tag')).toHaveText('app2 · ./ProductDetail');
    await expect(dialog.getByText('Add to cart')).toBeVisible();
    for (const name of ['Catalog', 'ProductDetail', 'Checkout']) {
      expect(scripts).toContain(new URL(`__federation_expose_${name}.js`, entry).href);
    }
    await dialog.getByText('Back', { exact: true }).click();
    await expect(dialog.locator('img')).toHaveAttribute('alt', /plain back/);
    await dialog.getByText('L', { exact: true }).click();
    await dialog.getByText('Add to cart').click();
    await expect(page.locator('.count')).toHaveText('4');
    await expect(page.locator('#cart .total')).toContainText('$230.40');
    await page.getByLabel('Remove one Edge Hoodie L').click();
    await page.getByLabel('Add one Edge Hoodie M').click();
    await page.getByText('Proceed to Checkout').click();
    await dialog.getByText('Place demo order · $230.40').click();
    await expect(dialog).toContainText('Demo order confirmed');
    await page.keyboard.press('Escape');
    await expect(page.locator('.count')).toHaveText('0');
    await expect(page.locator('#cart')).toContainText('Your cart is empty.');
    expect(errors).toEqual([]);
  });
}

test('runs the store remote without the host', async ({ page }) => {
  await page.goto(process.env.REMOTE_URL || new URL(entry).origin);
  await expect(page.getByRole('heading', { name: 'Store remote · Webpack' })).toBeVisible();
  await page.getByText('BYOC Travel Pack').click();
  await page.getByText('Add to cart').click();
  await expect(page.locator('.total')).toContainText('$259.20');
});

test('keeps checkout available if product details fail', async ({ page }) => {
  await page.route('**/__federation_expose_ProductDetail.js*', route => route.abort());
  await page.goto('/');
  await page.getByRole('button', { name: 'Edge Hoodie', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Could not load ProductDetail');
  await page.keyboard.press('Escape');
  await page.getByLabel('Add one Edge Hoodie M').click();
  await expect(page.locator('#cart .total')).toContainText('$230.40');
});
