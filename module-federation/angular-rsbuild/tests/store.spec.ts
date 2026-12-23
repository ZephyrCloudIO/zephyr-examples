import { env } from 'node:process';
import { test, expect as check, type Page } from '@playwright/test';

const expect = check.configure({ timeout: 30000 });
const host = env['HOST_URL'] || 'http://localhost:7360';
const titles = {
  catalog: 'Catalog', product: 'Product', checkout: 'Checkout',
  account: 'Account', design: 'Design system',
};
type Role = keyof typeof titles;
const roles = Object.keys(titles) as Role[];
const entries = new Map<Role, string>();

test.setTimeout(120000);

function monitor(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => {
    const { hostname } = new URL(request.url());
    if (host.startsWith('https:') && ['localhost', '127.0.0.1', '[::1]'].includes(hostname)) {
      errors.push(request.url());
    }
  });
  page.on('response', response => {
    if (response.status() >= 400) errors.push(response.url());
  });
  return errors;
}

async function shop(page: Page) {
  await page.goto(host);
  await expect(page.locator('#products .card')).toHaveCount(6, { timeout: 60000 });
  await expect(page.locator('.recs .card')).toHaveCount(4);
  await expect(page.locator('#account')).toContainText('Release channels');
  await expect(page.locator('#cart .total')).toContainText('$160.00');
  await expect(page.getByRole('button', { name: 'Split' })).toBeEnabled();
}

// Use the actual origins reported by the loaded modules. Zephyr resolves branch URLs.
test.beforeAll(async ({ browser }) => {
  test.setTimeout(120000);
  const page = await browser.newPage();
  const errors = monitor(page);
  const responses = new Set<string>();
  page.on('response', response => {
    if (response.ok()) responses.add(response.url().replace(/\?.*$/, ''));
  });
  try {
    await shop(page);
    await page.getByText('Inspect Config').click();
    const config = JSON.parse(await page.getByRole('dialog').locator('pre').innerText());
    expect(config.bundler).toBe('Rsbuild');
    expect(config.host).toEqual({ name: 'angular_rsbuild_store_host', url: new URL(host).origin });
    expect(config.remotes).toHaveLength(5);
    for (const role of roles) {
      const name = 'angular_rsbuild_' + role;
      const remote = config.remotes.find((item: { name: string }) => item.name === name);
      expect(remote.exposes.length).toBeGreaterThan(0);
      expect(responses).toContain(remote.entry);
      expect(responses).toContain(new URL('/remoteEntry.js', remote.entry).href);
      if (host.startsWith('https:')) expect(remote.entry).toMatch(/^https:/);
      if (new URL(host).hostname === 'localhost') {
        expect(new URL(remote.entry).origin).toBe('http://localhost:' + (7361 + roles.indexOf(role)));
      }
      entries.set(role, remote.entry);
    }
    expect(new Set([...entries.values()].map(entry => new URL(entry).origin)).size).toBe(5);
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
});

for (const width of [1440, 390]) {
  test.describe('width ' + width, () => {
    test.use({ viewport: { width, height: 880 }, isMobile: width === 390, hasTouch: width === 390 });

    test('inspects regions and changes releases without resetting the cart', async ({ page }) => {
      const errors = monitor(page);
      await shop(page);
      const boundaries = page.getByRole('button', { name: 'Boundaries' });
      await expect(boundaries).toHaveAttribute('aria-pressed', 'false');
      await expect(page.locator('[data-set="v1"]')).toHaveAttribute('aria-pressed', 'true');
      await page.getByLabel('Add one Edge Hoodie M').click();
      await page.getByText('See How Remotes Compose').click();
      await expect(boundaries).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.inspectbar span')).toHaveCount(5);
      await expect(page.locator('#products .tag')).toHaveText('catalog · Rsbuild · ds@1.4');
      await expect(page.locator('.recs .aurora-card')).toHaveCount(4);
      await expect(page.locator('#cart')).toHaveAttribute('data-ds', 'v1');
      await expect(page.locator('#account')).toHaveAttribute('data-ds', 'v2');
      await page.getByText('Manage channels').click();
      const dialog = page.getByRole('dialog');
      for (const [region, channel] of Object.entries({
        catalog: 'Canary', product: 'Production', checkout: 'Preview', account: 'Production',
      })) {
        await dialog.getByRole('combobox', { name: region }).selectOption(channel);
      }
      await page.keyboard.press('Escape');
      await expect(page.locator('#products .aurora-card')).toHaveCount(6);
      await expect(page.locator('.recs')).toHaveAttribute('data-ds', 'v1');
      await expect(page.locator('#cart')).toHaveAttribute('data-ds', 'v2');
      await expect(page.locator('#account')).toHaveAttribute('data-ds', 'v1');
      await page.getByRole('button', { name: 'v2.0' }).click();
      await expect(page.locator('.aurora-card')).toHaveCount(10);
      await page.getByRole('button', { name: 'v1.4' }).click();
      await expect(page.locator('.aurora-card')).toHaveCount(0);
      await expect(page.locator('.count')).toHaveText('4');
      await expect(page.locator('#cart .total')).toContainText('$230.40');
      await page.getByText('Inspect Config').click();
      await expect(dialog).toContainText('angular_rsbuild_design');
      expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
      await dialog.getByLabel('Close').click();
      await boundaries.click();
      await expect(page.locator('.inspectbar')).toBeHidden();
      expect(errors).toEqual([]);
    });

    test('filters, chooses a size, checks out and adds a recommendation', async ({ page }) => {
      const errors = monitor(page);
      await shop(page);
      await page.getByRole('button', { name: 'Back', exact: true }).click();
      await expect(page.locator('.photo')).toHaveAttribute('src', /hoodie-back/);
      await page.getByRole('button', { name: 'Apparel' }).click();
      const cards = page.locator('#products .card');
      await expect(cards).toHaveCount(3);
      await page.getByLabel('Sort products').selectOption('1');
      await expect(cards.first()).toContainText('Rolldown Studio Cap');
      const search = page.getByRole('searchbox');
      if (width === 1440) {
        await page.getByText('Search gear').click();
        await expect(search).toBeFocused();
      }
      await search.fill('ZS-APP-007');
      await expect(cards).toHaveCount(1);
      await search.fill('missing');
      await page.getByText('Reset Filters').click();
      await expect(cards).toHaveCount(6);
      await page.getByText('See How Remotes Compose').click();
      await page.locator('#products').getByText('Edge Hoodie').click();
      const dialog = page.getByRole('dialog');
      await expect(dialog.locator('.tag')).toHaveText('product · Rsbuild · ds@2.0');
      await dialog.getByText('Back', { exact: true }).click();
      await expect(dialog.locator('img')).toHaveAttribute('src', /hoodie-back/);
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
      await page.locator('.recs').getByText('Snapshot Ceramic Mug').click();
      await dialog.getByText('Add to cart').click();
      await expect(page.locator('#cart .total')).toContainText('$19.20');
      expect(errors).toEqual([]);
    });
  });
}

test('keeps the inspector and campaign in bounds', async ({ page }) => {
  await shop(page);
  await page.getByText('See How Remotes Compose').click();
  await page.locator('#campaign').scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => Array.from(document.images).every(img => img.naturalWidth > 0))).toBe(true);
  for (const width of [320, 390, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const clipped = await page.evaluate(() =>
      Array.from(document.querySelectorAll('body,.top,.hero,.card,.tag,.panel,.recs,.campaign'))
        .filter(el => el.scrollWidth > el.clientWidth + 1)
        .map(el => el.className || el.tagName)
    );
    expect(clipped, 'width ' + width).toEqual([]);
  }
});

for (const role of roles) {
  test('standalone ' + role, async ({ page }) => {
    const errors = monitor(page);
    await page.goto(new URL(entries.get(role)!).origin);
    await expect(page.getByRole('heading', { name: titles[role] + ' · Rsbuild' })).toBeVisible({ timeout: 60000 });
    expect(errors).toEqual([]);
  });

  test('isolates failure of ' + role, async ({ page }) => {
    await page.route(entries.get(role)! + '*', route => route.abort());
    await page.goto(host);
    const message = role === 'design' ? 'Design system unavailable' : role + ' remote is unavailable';
    await expect(page.getByRole('alert').first()).toContainText(message, { timeout: 30000 });
    if (role !== 'catalog') {
      await page.getByRole('button', { name: 'Accessories' }).click();
      await expect(page.locator('#products .card')).toHaveCount(2);
    }
    if (role !== 'checkout') {
      await page.getByLabel('Add one Edge Hoodie M').click();
      await expect(page.locator('.count')).toHaveText('4');
    }
    if (role !== 'account') await expect(page.locator('#account')).toContainText('Release channels');
    if (role !== 'product') await expect(page.locator('.recs .card')).toHaveCount(4);
  });
}
