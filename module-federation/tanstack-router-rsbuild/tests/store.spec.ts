import { expect, test, type Page } from '@playwright/test';

type Remote = { alias: string; entry: string; moduleName: string };
const titles = {
  router_catalog: 'Catalog · Rsbuild',
  router_product: 'Product · Rsbuild',
  router_checkout: 'Checkout · Rsbuild',
  router_account: 'Account · Rsbuild',
  router_design: 'Design system · Rsbuild',
};
const origins: Record<string, string> = {};
let modules: Remote[];

test.beforeAll(async ({ request, baseURL }) => {
  const manifest = await request.get('/mf-manifest.json', { maxRetries: 2 });
  expect(manifest.ok()).toBeTruthy();
  modules = (await manifest.json()).remotes;
  for (const { alias, entry } of modules) origins[alias] = new URL(entry).origin;
  expect(Object.keys(origins).sort()).toEqual(Object.keys(titles).sort());
  expect(new Set([...Object.values(origins), new URL(baseURL!).origin]).size).toBe(6);
  await Promise.all(
    Object.entries(origins).map(async ([alias, origin]) => {
      if (baseURL?.startsWith('https:')) {
        expect(new URL(origin).protocol).toBe('https:');
        expect(new URL(origin).hostname).not.toMatch(/(^|\.)localhost$|^127\.|^\[::1\]$/);
      }
      await expect
        .poll(
          async () =>
            request
              .get(origin + '/remoteEntry.js')
              .then(r => r.ok())
              .catch(() => false),
          { timeout: 55000, message: origin }
        )
        .toBe(true);
      const remote = await request.get(origin + '/mf-manifest.json', { maxRetries: 2 });
      expect(remote.ok()).toBeTruthy();
      const { name, exposes } = await remote.json();
      expect(name, origin).toBe(alias);
      const expected = modules.filter(m => m.alias === alias).map(m => m.moduleName);
      const actual = exposes.map((item: { name: string }) => item.name);
      expect(actual.sort(), alias).toEqual(expected.sort());
    })
  );
});

test.beforeEach(async ({ page, baseURL }) => {
  if (baseURL?.startsWith('https:')) {
    const allowed = [new URL(baseURL).origin, ...Object.values(origins)];
    page.on('request', request => expect(allowed).toContain(new URL(request.url()).origin));
  }
});

async function shop(page: Page) {
  await page.goto('/');
  await expect(page.locator('#products .card')).toHaveCount(6);
  await expect(page.getByRole('button', { name: 'Split' })).toBeEnabled();
  await expect(page.locator('.recs .card')).toHaveCount(4);
  await expect(page.locator('#account')).toContainText('Release channels');
  await expect(page.locator('#cart .total')).toContainText('$160.00');
}

test('loads the five federation entries and switches scoped components', async ({ page }) => {
  const entries = new Set<string>();
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => {
    if (r.ok()) entries.add(r.url().split('?')[0]);
  });
  await shop(page);
  for (const origin of Object.values(origins)) {
    expect(entries).toContain(origin + '/remoteEntry.js');
    expect(entries).toContain(origin + '/mf-manifest.json');
  }
  await expect(page.locator('header .tag')).toHaveText('host · Rsbuild · ds@1.4');
  await expect(page.locator('.page')).toHaveAttribute('data-ds', 'v1');
  await expect(page.locator('.switch')).toHaveAttribute('aria-pressed', 'false');
  await page.getByLabel('Add one Edge Hoodie M').click();
  await page.getByText('See How Remotes Compose').click();
  await expect(page.locator('.inspectbar')).toBeVisible();
  await expect(page.locator('#products .tag')).toHaveText('catalog · Rsbuild · ds@1.4');
  await expect(page.locator('.recs .aurora-card')).toHaveCount(4);
  await expect(page.locator('#account')).toHaveAttribute('data-ds', 'v2');
  await expect(page.locator('.switch')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.recs .tag')).toHaveText('product · Rsbuild · ds@2.0');
  await expect(page.locator('#cart .tag')).toHaveText('checkout · Rsbuild · ds@1.4');
  await expect(page.locator('#account .tag')).toHaveText('account · Rsbuild · ds@2.0');
  await expect(page.locator('.recs')).toHaveCSS('--accent', '#38bdf8');
  await expect(page.locator('#cart')).toHaveCSS('--accent', '#10b981');
  await page.getByText('Manage channels').click();
  await page.getByRole('combobox', { name: 'catalog', exact: true }).selectOption('Canary');
  await page.keyboard.press('Escape');
  await expect(page.locator('#products .aurora-card')).toHaveCount(6);
  await expect(page.locator('#cart')).toHaveAttribute('data-ds', 'v1');
  await page.getByRole('button', { name: 'v2.0' }).click();
  await expect(page.locator('#cart')).toHaveAttribute('data-ds', 'v2');
  await page.getByText('Manage channels').click();
  await page.getByRole('combobox', { name: 'checkout', exact: true }).selectOption('Preview');
  await page.getByRole('combobox', { name: 'product', exact: true }).selectOption('Production');
  await page.getByRole('combobox', { name: 'account', exact: true }).selectOption('Production');
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-set="split"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#cart')).toHaveAttribute('data-ds', 'v2');
  await expect(page.locator('.recs')).toHaveAttribute('data-ds', 'v1');
  await expect(page.locator('#account')).toHaveAttribute('data-ds', 'v1');
  await page.getByRole('button', { name: 'v1.4' }).click();
  await expect(page.locator('.aurora-card')).toHaveCount(0);
  await page.getByText('Inspect Config').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('tanstack_router_host');
  await expect(dialog).toContainText('Design system');
  for (const { alias, moduleName, entry } of modules) {
    await expect(dialog).toContainText(alias + '/' + moduleName);
    await expect(dialog).toContainText(entry);
  }
  await expect(page.locator('.count')).toHaveText('4');
  await expect(page.locator('#cart .total')).toContainText('$230.40');
  await page.getByLabel('Close', { exact: true }).click();
  await page.getByRole('button', { name: 'Boundaries' }).click();
  await expect(page.locator('.inspectbar')).toBeHidden();
  expect(errors).toEqual([]);
});

test('filters, sorts and searches the catalog', async ({ page }) => {
  await shop(page);
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.locator('.photo')).toHaveAttribute('src', /hoodie-back/);
  await page.getByRole('button', { name: 'Apparel' }).click();
  const cards = page.locator('#products .card');
  await expect(cards).toHaveCount(3);
  await page.getByLabel('Sort products').selectOption('1');
  await expect(cards.first()).toContainText('Rolldown Studio Cap');
  const searchButton = page.getByRole('button', { name: 'Search gear' });
  if (await searchButton.isVisible()) await searchButton.click();
  else await page.getByRole('searchbox').focus();
  const search = page.getByRole('searchbox');
  await expect(search).toBeFocused();
  await search.fill('ZS-APP-007');
  await expect(cards).toHaveCount(1);
  await search.fill('nonexistent');
  await page.getByText('Reset Filters').click();
  await expect(cards).toHaveCount(6);
});

test('adds a size, updates quantities and completes demo checkout', async ({ page }) => {
  await shop(page);
  await page.locator('#products').getByText('Edge Hoodie').click();
  await expect(page).toHaveURL(/\/products\/edge-hoodie$/);
  const dialog = page.getByRole('dialog');
  await page.goBack();
  await expect(dialog).toHaveCount(0);
  await page.goForward();
  await page.reload();
  await dialog.getByText('Back', { exact: true }).click();
  await expect(dialog.locator('img')).toHaveAttribute('src', /hoodie-back/);
  await dialog.getByText('L', { exact: true }).click();
  await dialog.getByText('Add to cart', { exact: false }).click();
  await expect(page.locator('.count')).toHaveText('4');
  await expect(page.locator('#cart .total')).toContainText('$230.40');
  await page.getByLabel('Remove one Edge Hoodie L').click();
  await page.getByLabel('Add one Edge Hoodie M').click();
  await page.reload();
  await expect(page.locator('.count')).toHaveText('4');
  await page.getByText('Proceed to Checkout').click();
  await dialog.getByText('Place demo order · $230.40').click();
  await expect(dialog).toContainText('Demo order confirmed');
  await page.keyboard.press('Escape');
  await expect(page.locator('.count')).toHaveText('0');
  await page.locator('.recs').getByText('Snapshot Ceramic Mug').click();
  await dialog.getByText('Add to cart', { exact: false }).click();
  await expect(page.locator('#cart .total')).toContainText('$19.20');
});

test('checkout failure leaves the catalog and account available', async ({ page }) => {
  await page.route(origins.router_checkout + '/remoteEntry.js*', route => route.abort());
  await page.goto('/');
  await expect(page.locator('#cart')).toContainText('checkout remote is unavailable');
  await page.getByRole('button', { name: 'Accessories' }).click();
  await expect(page.locator('#products .card')).toHaveCount(2);
  await expect(page.locator('#account')).toContainText('Release channels');
  await page.unroute(origins.router_checkout + '/remoteEntry.js*');
  await page.locator('#cart').getByRole('button', { name: 'Retry' }).click();
  await expect(page.locator('#cart .total')).toContainText('$160.00');
  await expect(page.locator('#products .card')).toHaveCount(2);
});

for (const region of ['catalog', 'account', 'product']) {
  test(region + ' failure leaves other regions usable', async ({ page }) => {
    await page.route(origins['router_' + region] + '/remoteEntry.js*', route => route.abort());
    await page.goto('/');
    await expect(page.getByRole('alert').first()).toContainText(region + ' remote is unavailable');
    await page.getByLabel('Add one Edge Hoodie M').click();
    await expect(page.locator('#cart .total')).toContainText('$230.40');
    if (region !== 'catalog') await expect(page.locator('#products .card')).toHaveCount(6);
    if (region !== 'product') await expect(page.locator('.recs .card')).toHaveCount(4);
    if (region !== 'account')
      await expect(page.locator('#account')).toContainText('Release channels');
  });
}

test('design system failure keeps the built-in cards and checkout usable', async ({ page }) => {
  await page.route(origins.router_design + '/remoteEntry.js*', route => route.abort());
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText('Design system unavailable');
  await expect(page.locator('#products .card')).toHaveCount(6);
  await page.getByLabel('Add one Edge Hoodie M').click();
  await expect(page.locator('.count')).toHaveText('4');
});

test('responsive layout keeps the complete catalog and inspector in bounds', async ({ page }) => {
  await shop(page);
  await page.getByText('See How Remotes Compose').click();
  await page.locator('#campaign').scrollIntoViewIfNeeded();
  await expect
    .poll(() => page.evaluate(() => Array.from(document.images).every(img => img.naturalWidth > 0)))
    .toBe(true);
  for (const width of [320, 390, 768, 861, 1024, 1241, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const clipped = await page.evaluate(() =>
      Array.from(document.querySelectorAll('body,.hero,.card,.tag,.panel,.recs'))
        .filter(el => el.scrollWidth > el.clientWidth + 1)
        .map(el => el.className || el.tagName)
    );
    expect(clipped, 'width ' + width).toEqual([]);
    if (width <= 1240) {
      const gap = await page.evaluate(() => {
        const tag = document.querySelector('#cart .tag')!.getBoundingClientRect();
        const recs = document.querySelector('.recs')!.getBoundingClientRect();
        return tag.top - recs.bottom;
      });
      expect(gap, 'checkout tag clearance at ' + width).toBeGreaterThan(6);
    }
  }
});

test('typed routes load only the active region and design system on a direct visit', async ({
  page,
}) => {
  const entries = new Set<string>();
  page.on('response', response => {
    const url = new URL(response.url());
    if (response.ok() && url.pathname === '/remoteEntry.js') entries.add(url.origin);
  });
  await page.goto('/products?category=Apparel&q=hoodie');
  await expect(page.locator('.card')).toHaveCount(1);
  await expect(page.getByText('Split', { exact: true })).toBeEnabled();
  expect(entries).toEqual(new Set([origins.router_catalog, origins.router_design]));
  const filteredURL = page.url();
  await page.getByText('Edge Hoodie', { exact: true }).click();
  await expect(page.locator('.detail')).toBeVisible();
  expect(entries).toContain(origins.router_product);
  expect(entries).not.toContain(origins.router_checkout);
  await page.goBack();
  await expect(page).toHaveURL(filteredURL);
  await expect(page.getByRole('searchbox')).toHaveValue('hoodie');
  await page.goForward();
  await page.getByText('L', { exact: true }).click();
  await page.getByText('Add to cart', { exact: false }).click();
  await expect(page).toHaveURL(/\/checkout$/);
  await expect(page.locator('.total')).toContainText('$230.40');
  expect(entries).toContain(origins.router_checkout);
  expect(entries).not.toContain(origins.router_account);
  await page.goBack();
  await expect(page.locator('.detail')).toBeVisible();
  await page.goForward();
  await page.reload();
  await expect(page.getByText('Size L')).toBeVisible();
  await expect(page.locator('.count')).toHaveText('4');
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
  const entry = origins.router_checkout + '/remoteEntry.js*';
  await page.route(entry, route => route.abort());
  await page.goto('/checkout');
  await expect(page.getByRole('alert')).toContainText('unavailable');
  await page.unroute(entry);
  await page.evaluate(() => {
    document.body.dataset.retry = 'pending';
  });
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(page.locator('.total')).toContainText('$160.00');
  await expect(page.locator('body')).toHaveAttribute('data-retry', 'pending');
});

test('standalone remotes work without the host', async ({ page }) => {
  for (const [name, title] of Object.entries(titles)) {
    await page.goto(origins[name]);
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
  }
  await page.goto(origins.router_catalog + '/#/products');
  await page.locator('.card').getByText('Edge Hoodie').click();
  await page.getByText('Add to cart', { exact: false }).click();
  await expect(page.locator('.total')).toContainText('$230.40');
  await page.goto(origins.router_checkout);
  await page.getByText('Add Edge Hoodie').click();
  await expect(page.locator('.total')).toContainText('$230.40');
});

test('a malformed manifest does not crash the inspector', async ({ page }) => {
  await shop(page);
  await page.route('**/mf-manifest.json', route => route.fulfill({ json: { name: 'host' } }));
  await page.getByText('Inspect Config').click();
  await expect(page.getByRole('alert')).toContainText('Federation manifest unavailable');
  await page.keyboard.press('Escape');
  await expect(page.locator('#products .card')).toHaveCount(6);
});
