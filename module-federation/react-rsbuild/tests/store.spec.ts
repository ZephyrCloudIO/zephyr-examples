import { test, expect, type Page } from '@playwright/test';
import { localEntries } from '../consumer/src/entries';

const deployed = Boolean(process.env.STORE_URL);
const entries = { rsbuild_emerald: '', rsbuild_aurora: '' };
const localRequests: string[] = [];

test.beforeAll(async ({ request }) => {
  const { dependencies } = await (await request.get('/zephyr-manifest.json')).json();
  for (const name of Object.keys(entries) as (keyof typeof entries)[]) {
    const url = deployed ? dependencies[name].manifest_url : localEntries[name];
    const response = await request.get(url);
    expect(response.ok()).toBe(true);
    const { metaData, exposes } = await response.json();
    expect(metaData.name).toBe(name);
    expect(metaData.buildInfo.buildVersion).toBe(name === 'rsbuild_emerald' ? '1.4.0' : '2.0.0');
    expect(exposes[0].path).toBe('./design');
    entries[name] = new URL(metaData.remoteEntry.name, url).href;
    if (deployed) {
      expect(entries[name]).toMatch(/^https:\/\//);
      expect(entries[name]).toBe(dependencies[name].remote_entry_url);
    }
  }
  expect(new URL(entries.rsbuild_emerald).origin).not.toBe(new URL(entries.rsbuild_aurora).origin);
});

test.beforeEach(async ({ page }) => {
  localRequests.length = 0;
  if (deployed) {
    page.on('request', request => {
      if (/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(new URL(request.url()).hostname)) {
        localRequests.push(request.url());
      }
    });
  }
});

test.afterEach(() => {
  expect(localRequests).toEqual([]);
});

async function shop(page: Page) {
  await page.goto('/');
  await expect(page.locator('#products .card')).toHaveCount(6);
  await expect(page.locator('.recs .card')).toHaveCount(4);
  await expect(page.locator('#design')).toContainText('Obsidian Emerald v1.4');
  await expect(page.locator('#cart .total')).toContainText('$160.00');
}

for (const width of [1440, 390]) {
  test('swaps provider builds and preserves consumer state at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const loaded = new Set<string>();
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.ok()) loaded.add(response.url().split('?')[0]);
    });
    await shop(page);
    expect(loaded).toContain(entries.rsbuild_emerald);
    expect(loaded).not.toContain(entries.rsbuild_aurora);
    await page.getByText('See How Remotes Compose').click();
    await expect(page.locator('.inspectbar')).toContainText('Provider · Obsidian Emerald v1.4');
    await expect(page.locator('#products')).toHaveCSS('outline-style', 'dashed');
    await expect(page.locator('.provider.card').first()).toHaveCSS('outline-style', 'solid');
    await page.getByLabel('Add one Edge Hoodie M').click();
    await page.getByRole('searchbox').fill('mug');
    await page.getByRole('button', { name: 'v2.0' }).click();
    await expect(page.locator('#products .aurora-card')).toHaveCount(1);
    expect(loaded).toContain(entries.rsbuild_aurora);
    await expect(page.locator('.inspectbar')).toContainText('Provider · Aurora Precision v2.0');
    await expect(page.locator('.count')).toHaveText('4');
    await expect(page.locator('#cart .total')).toContainText('$230.40');
    await expect(page.locator('#cart .btn')).toHaveCSS('border-radius', '999px');
    await page.getByText('Inspect Config').click();
    await expect(page.locator('dialog .entry')).toHaveAttribute('href', entries.rsbuild_aurora);
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'v1.4' }).click();
    await expect(page.locator('.aurora-card')).toHaveCount(0);
    await expect(page.locator('#cart .btn')).toHaveCSS('border-radius', '8px');
    await expect(page.getByRole('searchbox')).toHaveValue('mug');
    await page.getByRole('button', { name: 'Boundaries' }).click();
    await expect(page.locator('.inspectbar')).toBeHidden();
    expect(errors).toEqual([]);
  });
}

test('keeps the active provider if the other entry fails', async ({ page }) => {
  await page.route(entries.rsbuild_aurora + '*', route => route.abort());
  await shop(page);
  await page.getByRole('button', { name: 'v2.0' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Could not load v2.0' })).toBeVisible();
  await expect(page.locator('#design')).toContainText('Obsidian Emerald v1.4');
  await page.getByLabel('Add one Edge Hoodie M').click();
  await expect(page.locator('.count')).toHaveText('4');
});

test('loads v2.0 if the initial provider fails', async ({ page }) => {
  await page.route(entries.rsbuild_emerald + '*', route => route.abort());
  await page.goto('/');
  await expect(page.getByText('Could not load v1.4', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'v2.0' }).click();
  await expect(page.locator('#products .aurora-card')).toHaveCount(6);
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
  await page.getByRole('button', { name: 'Search gear' }).click();
  const search = page.getByRole('searchbox');
  await expect(search).toBeFocused();
  await search.fill('ZS-APP-007');
  await expect(cards).toHaveCount(1);
  await search.fill('nonexistent');
  await page.getByText('Reset Filters').click();
  await expect(cards).toHaveCount(6);
});

test('adds a size, updates quantities and completes demo checkout', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await shop(page);
  await page.locator('#products').getByText('Edge Hoodie').click();
  const dialog = page.getByRole('dialog');
  await dialog.getByText('Back', { exact: true }).click();
  await expect(dialog.locator('img')).toHaveAttribute('src', /hoodie-back/);
  await dialog.getByText('L', { exact: true }).click();
  await dialog.getByText('Add to cart', { exact: false }).click();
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
  await dialog.getByText('Add to cart', { exact: false }).click();
  await expect(page.locator('#cart .total')).toContainText('$19.20');
});

test('responsive layout keeps the complete catalog and inspector in bounds', async ({ page }) => {
  await shop(page);
  await page.getByText('See How Remotes Compose').click();
  await page.locator('#campaign').scrollIntoViewIfNeeded();
  await expect
    .poll(() => page.evaluate(() => Array.from(document.images).every(img => img.naturalWidth > 0)))
    .toBe(true);
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390, 561, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const clipped = await page.evaluate(() =>
      Array.from(document.querySelectorAll('body,.hero,.card,.inspectbar,.top,.pill,.panel,.recs'))
        .filter(el => el.scrollWidth > el.clientWidth + 1)
        .map(el => el.className || el.tagName)
    );
    expect(clipped, 'width ' + width).toEqual([]);
  }
});

for (const [name, title] of Object.entries({
  rsbuild_emerald: 'Obsidian Emerald v1.4',
  rsbuild_aurora: 'Aurora Precision v2.0',
})) {
  test('standalone ' + name, async ({ page }) => {
    await page.goto(new URL(entries[name as keyof typeof entries]).origin);
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
    await page.getByRole('button', { name: 'Edge Hoodie' }).click();
    await page.getByText('Back to collection').click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
}
