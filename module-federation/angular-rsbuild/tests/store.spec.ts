import { expect, test, type Page } from '@playwright/test';

const host = process.env.HOST_URL || 'http://localhost:6550';
const remote = process.env.REMOTE_URL || 'http://localhost:6551';
const entry = '/mf-manifest.json';

async function shop(page: Page, url: string) {
  const errors: string[] = [];
  const entries = new Set<string>();
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => {
    if (url.startsWith('https:') && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(new URL(request.url()).hostname)) {
      errors.push(request.url());
    }
  });
  page.on('response', response => {
    const asset = new URL(response.url());
    if (!response.ok() && response.status() >= 400) errors.push(response.url());
    if (asset.origin !== new URL(url).origin && asset.pathname.endsWith(entry) && response.ok()) {
      entries.add(asset.origin);
    }
  });
  await page.goto(url);
  await expect(page.locator('#products .card')).toHaveCount(6, { timeout: 30000 });
  if (url === host) expect(entries.size).toBe(1);
  await expect(page.locator('#cart .total')).toContainText('$160.00');
  return errors;
}

test.setTimeout(90000);

for (const width of [1440, 390]) {
  test('shop and check out at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 880 });
    const errors = await shop(page, host);
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await expect(page.locator('.photo')).toHaveAttribute('src', /hoodie-back/);
    await page.getByText('See How Remotes Compose').click();
    await expect(page.locator('#products .tag')).toBeVisible();
    await page.getByText('Inspect Config').click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('angular_rsbuild_remote/Catalog');
    await page.keyboard.press('Escape');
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
    await page.locator('#products').getByText('Edge Hoodie').click();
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
    await page.locator('#campaign').scrollIntoViewIfNeeded();
    await expect.poll(() => page.evaluate(() => Array.from(document.images).every(img => img.naturalWidth > 0))).toBe(true);
    for (const w of [320, 390, 768, 1024, 1280, 1440]) {
      await page.setViewportSize({ width: w, height: 880 });
      const clipped = await page.evaluate(() =>
        Array.from(document.querySelectorAll('body,.top,.hero,.card,.tag,.panel,.campaign'))
          .filter(el => el.scrollWidth > el.clientWidth + 1)
          .map(el => el.className || el.tagName)
      );
      expect(clipped, 'width ' + w).toEqual([]);
    }
    expect(errors).toEqual([]);
  });
}

test('the remote works on its own', async ({ page }) => {
  const errors = await shop(page, remote);
  await expect(page.locator('h1')).toContainText('Catalog · Angular + Rsbuild');
  await page.locator('#products').getByText('Snapshot Ceramic Mug').click();
  await page.getByText('Add to cart').click();
  await expect(page.locator('#cart .total')).toContainText('$179.20');
  expect(errors).toEqual([]);
});

test('the host keeps checkout available when the catalog fails', async ({ page }) => {
  await page.route('**' + entry + '*', route =>
    new URL(route.request().url()).origin === new URL(host).origin ? route.continue() : route.abort()
  );
  await page.goto(host);
  await expect(page.getByRole('alert')).toContainText('Catalog remote is unavailable', { timeout: 30000 });
  await page.getByLabel('Add one Edge Hoodie M').click();
  await expect(page.locator('.count')).toHaveText('4');
});
