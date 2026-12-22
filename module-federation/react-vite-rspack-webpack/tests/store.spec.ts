import { test, expect, type Page } from '@playwright/test';
import { remotes } from '../host/src/federation';

test.beforeAll(async ({ request }) => {
  await Promise.all(
    Object.values(remotes).map(({ entry }) =>
      expect
        .poll(
          async () =>
            request
              .get(entry)
              .then(r => r.ok())
              .catch(() => false),
          { timeout: 60000, message: entry }
        )
        .toBe(true)
    )
  );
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
  for (const { entry } of Object.values(remotes)) expect(entries).toContain(entry);
  await page.getByText('See How Remotes Compose').click();
  await expect(page.locator('.inspectbar')).toBeVisible();
  await expect(page.locator('#products .tag')).toHaveText('catalog · Rspack · ds@1.4');
  await expect(page.locator('.recs .aurora-card')).toHaveCount(4);
  await expect(page.locator('#account')).toHaveAttribute('data-ds', 'v2');
  await page.getByText('Manage channels').click();
  await page.getByRole('combobox', { name: 'catalog', exact: true }).selectOption('Canary');
  await page.keyboard.press('Escape');
  await expect(page.locator('#products .aurora-card')).toHaveCount(6);
  await expect(page.locator('#cart')).toHaveAttribute('data-ds', 'v1');
  await page.getByRole('button', { name: 'v2.0' }).click();
  await expect(page.locator('#cart')).toHaveAttribute('data-ds', 'v2');
  await page.getByRole('button', { name: 'v1.4' }).click();
  await expect(page.locator('.aurora-card')).toHaveCount(0);
  await page.getByText('Inspect Config').click();
  await expect(page.getByRole('dialog')).toContainText('vite_product');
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

test('checkout failure leaves the catalog and account available', async ({ page }) => {
  await page.route(remotes.vite_webpack.entry + '*', route => route.abort());
  await page.goto('/');
  await expect(page.locator('#cart')).toContainText('checkout remote is unavailable');
  await page.getByRole('button', { name: 'Accessories' }).click();
  await expect(page.locator('#products .card')).toHaveCount(2);
  await expect(page.locator('#account')).toContainText('Release channels');
});

test('design system failure keeps the built-in cards and checkout usable', async ({ page }) => {
  await page.route(remotes.vite_design.entry + '*', route => route.abort());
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
  for (const width of [320, 390, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const clipped = await page.evaluate(() =>
      Array.from(document.querySelectorAll('body,.hero,.card,.tag,.panel,.recs'))
        .filter(el => el.scrollWidth > el.clientWidth + 1)
        .map(el => el.className || el.tagName)
    );
    expect(clipped, 'width ' + width).toEqual([]);
  }
});

for (const [name, title] of Object.entries({
  vite_remote: 'Account · Vite',
  vite_webpack: 'Checkout · Webpack',
  vite_rspack: 'Catalog · Rspack',
  vite_product: 'Product · Rspack',
  vite_design: 'Design system · Rspack',
})) {
  test('standalone ' + name, async ({ page }) => {
    await page.goto(new URL(remotes[name as keyof typeof remotes].entry).origin);
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
  });
}
