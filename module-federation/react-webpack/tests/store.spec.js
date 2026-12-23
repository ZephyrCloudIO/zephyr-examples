const { test, expect } = require('@playwright/test');
const { host, remotes } = require('../federation');
const { localEntry } = require('../dev');

const entries = {};
const moduleScripts = {};
const deployed = Boolean(process.env.STORE_URL);

test.beforeAll(async ({ request }) => {
  const { dependencies } = deployed
    ? await (await request.get('/zephyr-manifest.json')).json()
    : {};
  await Promise.all(
    remotes.map(async remote => {
      const entry = deployed ? dependencies[remote.name].remote_entry_url : localEntry(remote);
      if (deployed) expect(new URL(entry).protocol).toBe('https:');
      entries[remote.name] = entry;
      await expect
        .poll(
          () =>
            request
              .get(entry)
              .then(r => r.ok())
              .catch(() => false),
          { timeout: 25000, message: entry },
        )
        .toBe(true);
      const manifest = await (await request.get(new URL('mf-manifest.json', entry).href)).json();
      expect(manifest.name).toBe(remote.name);
      expect(manifest.exposes.map(item => item.path).sort()).toEqual(
        Object.keys(remote.exposes).sort(),
      );
      for (const item of manifest.exposes) {
        const files = item.assets.js.sync;
        expect(files.length).toBeGreaterThan(0);
        moduleScripts[item.id] = files.map(file => new URL(file, entry).href);
      }
    }),
  );
  expect(new Set(Object.values(entries).map(url => new URL(url).origin)).size).toBe(5);
});

test.beforeEach(({ page }) => {
  if (deployed)
    page.on('request', request => {
      expect(['localhost', '127.0.0.1', '[::1]']).not.toContain(new URL(request.url()).hostname);
    });
});

async function shop(page) {
  await page.goto('/');
  await expect(page.locator('#products .card')).toHaveCount(6);
  await expect(page.getByRole('button', { name: 'Split' })).toBeEnabled();
  await expect(page.locator('.recs .card')).toHaveCount(4);
  await expect(page.locator('#account')).toContainText('Release channels');
  await expect(page.locator('#cart .total')).toContainText('$160.00');
}

for (const width of [1440, 390]) {
  test(`inspects deployments, switches releases and checks out at ${width}px`, async ({ page }) => {
    test.setTimeout(60000);
    await page.setViewportSize({ width, height: 900 });
    const errors = [];
    const scripts = new Set();
    page.on('pageerror', error => errors.push(error.message));
    page.on('requestfailed', request => errors.push(request.url()));
    page.on('response', response => {
      if (!response.ok()) errors.push(response.url());
      if (response.request().resourceType() === 'script') scripts.add(response.url().split('?')[0]);
    });
    await shop(page);
    const toggle = page.getByRole('button', { name: 'Boundaries' });
    const dialog = page.getByRole('dialog');
    const mode = label => page.getByRole('button', { name: label, exact: true });
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(mode('v1.4')).toHaveAttribute('aria-pressed', 'true');
    await page.getByText('See How Remotes Compose').click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(mode('Split')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.inspectbar span')).toHaveText([
      'host',
      'catalog',
      'product',
      'checkout',
      'account',
    ]);
    await expect(page.locator('#products .tag')).toHaveText('catalog · Webpack · ds@1.4');
    await expect(page.locator('.recs .aurora-card')).toHaveCount(4);
    await expect(page.locator('#account')).toHaveAttribute('data-ds', 'v2');
    await expect(page.locator('#cart')).toHaveAttribute('data-ds', 'v1');
    await page.getByText('Inspect Config').click();
    await expect(dialog.locator('pre')).toContainText(host);
    const config = JSON.parse(await dialog.locator('pre').textContent());
    expect(config.host.url).toBe(new URL(page.url()).origin);
    expect(config.bundler).toBe('Webpack 5');
    for (const remote of remotes) {
      const entry = entries[remote.name];
      expect(scripts).toContain(entry);
      expect(config.remotes[remote.name]).toEqual({ entry, modules: Object.keys(remote.exposes) });
    }
    expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await dialog.getByLabel('Close').click();

    await page.locator('#products').getByText('Edge Hoodie').click();
    await expect(dialog.locator('.tag')).toHaveText('product · Webpack · ds@2.0');
    await dialog.getByText('Back', { exact: true }).click();
    await expect(dialog.locator('img')).toHaveAttribute('alt', /plain back/);
    await dialog.getByText('L', { exact: true }).click();
    await dialog.getByText('Add to cart').click();
    await expect(page.locator('.count')).toHaveText('4');
    for (const url of Object.values(moduleScripts).flat()) expect(scripts).toContain(url);
    await page.getByText('Manage channels').click();
    for (const [name, channel] of Object.entries({
      catalog: 'Canary',
      product: 'Production',
      checkout: 'Preview',
      account: 'Production',
    })) {
      await dialog.getByRole('combobox', { name, exact: true }).selectOption(channel);
    }
    await page.keyboard.press('Escape');
    await expect(page.locator('#products .aurora-card')).toHaveCount(6);
    await expect(page.locator('.recs')).toHaveAttribute('data-ds', 'v1');
    await expect(page.locator('#cart')).toHaveAttribute('data-ds', 'v2');
    await expect(page.locator('#account')).toHaveAttribute('data-ds', 'v1');
    await mode('v2.0').click();
    await expect(page.locator('.page')).toHaveAttribute('data-ds', 'v2');
    await expect(page.locator('.page')).toHaveCSS('background-color', 'rgb(11, 14, 20)');
    await expect(page.locator('.aurora-card')).toHaveCount(10);
    await mode('v1.4').click();
    await expect(page.locator('.aurora-card')).toHaveCount(0);
    await toggle.click();
    await expect(page.locator('.inspectbar')).toBeHidden();
    await expect(page.locator('#cart .total')).toContainText('$230.40');
    await page.getByLabel('Remove one Edge Hoodie L').click();
    await page.getByLabel('Add one Edge Hoodie M').click();
    await page.getByText('Proceed to Checkout').click();
    await dialog.getByText('Place demo order · $230.40').click();
    await expect(dialog).toContainText('Demo order confirmed');
    await page.keyboard.press('Escape');
    await expect(page.locator('.count')).toHaveText('0');
    await page.locator('.recs').getByText('Snapshot Ceramic Mug').click();
    await dialog.getByText('Add to cart').click();
    await expect(page.locator('#cart .total')).toContainText('$19.20');
    expect(errors).toEqual([]);
  });
}

test('filters, sorts and searches the catalog', async ({ page }) => {
  await shop(page);
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.locator('.photo')).toHaveAttribute('alt', /plain back/);
  await page.getByRole('button', { name: 'Apparel' }).click();
  const cards = page.locator('#products .card');
  await expect(cards).toHaveCount(3);
  await page.getByLabel('Sort products').selectOption('1');
  await expect(cards.first()).toContainText('Rolldown Studio Cap');
  await page.getByRole('button', { name: 'Search gear' }).click();
  const search = page.getByRole('searchbox');
  await expect(search).toBeFocused();
  await search.fill('ZS-APP-007');
  await expect(cards).toHaveCount(1);
  await search.fill('nonexistent');
  await page.getByText('Reset Filters').click();
  await expect(cards).toHaveCount(6);
});

test('checkout failure leaves the catalog and account available', async ({ page }) => {
  await page.route(entries.webpack_store_checkout + '*', route => route.abort());
  await page.goto('/');
  await expect(page.locator('#cart')).toContainText('checkout remote is unavailable');
  await page.getByRole('button', { name: 'Accessories' }).click();
  await expect(page.locator('#products .card')).toHaveCount(2);
  await expect(page.locator('#account')).toContainText('Release channels');
  await page.unrouteAll();
  await page.getByRole('button', { name: 'Reload page' }).click();
  await expect(page.locator('#cart .total')).toContainText('$160.00');
});

test('design system failure keeps the built-in cards and checkout usable', async ({ page }) => {
  await page.route(entries.webpack_store_design + '*', route => route.abort());
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText('Design system unavailable');
  await expect(page.locator('#products .card')).toHaveCount(6);
  await page.getByLabel('Add one Edge Hoodie M').click();
  await expect(page.locator('.count')).toHaveText('4');
});

test('account failure leaves checkout and the design selector available', async ({ page }) => {
  await page.route(entries.webpack_store_account + '*', route => route.abort());
  await page.goto('/');
  await expect(page.locator('#account')).toContainText('account remote is unavailable');
  await page.getByRole('button', { name: 'v2.0' }).click();
  await expect(page.locator('#cart')).toHaveAttribute('data-ds', 'v2');
  await page.getByText('Proceed to Checkout').click();
  await expect(page.getByRole('dialog')).toContainText('Review your order');
});

test('catalog failure leaves recommendations and product details available', async ({ page }) => {
  await page.route(entries.webpack_store_catalog + '*', route => route.abort());
  await page.goto('/');
  await expect(page.locator('#products')).toContainText('catalog remote is unavailable');
  await page.locator('.recs').getByText('BYOC Travel Pack').click();
  await page.getByText('Add to cart').click();
  await expect(page.locator('#cart .total')).toContainText('$259.20');
});

test('responsive layout keeps the complete catalog and inspector in bounds', async ({ page }) => {
  await shop(page);
  await page.getByText('See How Remotes Compose').click();
  await page.locator('#campaign').scrollIntoViewIfNeeded();
  await expect
    .poll(() => page.evaluate(() => Array.from(document.images).every(img => img.naturalWidth > 0)))
    .toBe(true);
  for (const width of [320, 390, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const clipped = await page.evaluate(() =>
      Array.from(document.querySelectorAll('body,.hero,.card,.tag,.panel,.recs'))
        .filter(el => el.scrollWidth > el.clientWidth + 1)
        .map(el => el.className || el.tagName),
    );
    expect(clipped, 'width ' + width).toEqual([]);
  }
});

test('keeps checkout available if product details fail', async ({ page }) => {
  const [detail] = moduleScripts['webpack_store_product:ProductDetail'];
  await page.route(detail + '*', route => route.abort());
  await page.goto('/');
  await page.locator('#products').getByText('Edge Hoodie').click();
  await expect(page.getByRole('alert')).toContainText('product remote is unavailable');
  await page.keyboard.press('Escape');
  await page.getByLabel('Add one Edge Hoodie M').click();
  await expect(page.locator('#cart .total')).toContainText('$230.40');
});

for (const [region, title] of Object.entries({
  account: 'Account',
  checkout: 'Checkout',
  catalog: 'Catalog',
  product: 'Product',
  design: 'Design system',
})) {
  test('standalone ' + region, async ({ page }) => {
    await page.goto(new URL(entries['webpack_store_' + region]).origin);
    await expect(page.getByRole('heading', { name: title + ' · Webpack' })).toBeVisible();
  });
}

test('keeps the cart after a reload', async ({ page }) => {
  await shop(page);
  await page.getByLabel('Add one Edge Hoodie M').click();
  await expect(page.locator('#cart .total')).toContainText('$230.40');
  await page.reload();
  await expect(page.locator('#cart .total')).toContainText('$230.40');
});
