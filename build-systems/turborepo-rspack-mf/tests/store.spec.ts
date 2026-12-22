import { expect, type Page, test } from '@playwright/test';

async function visit(page: Page) {
  const entries = new Set<string>();
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => {
    const { hostname } = new URL(request.url());
    if (process.env.STORE_URL && /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(hostname)) {
      errors.push(request.url());
    }
  });
  page.on('response', (response) => {
    const url = new URL(response.url());
    if (response.status() >= 400) errors.push(response.url());
    if (response.ok() && url.pathname.endsWith('/remoteEntry.js')) entries.add(url.origin);
  });
  await page.goto('/');
  await expect(page.locator('#products .card')).toHaveCount(6);
  await expect(page.locator('.recs .card')).toHaveCount(4);
  await expect(page.locator('#cart .total')).toContainText('$160.00');
  expect(entries.size).toBe(2);
  expect(entries.has(new URL(page.url()).origin)).toBe(false);
  return { entries, errors };
}

test('inspects both deployments and previews one project at a time', async ({ page }) => {
  const { entries, errors } = await visit(page);
  await page.getByText('See How Remotes Compose').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('turbo_store_host');
  const remotes = new Map<string, string>();
  for (const name of ['catalog', 'checkout']) {
    await dialog.getByRole('button', { name, exact: true }).click();
    await expect(dialog).toContainText(`apps/${name}`);
    await expect(dialog.locator('code')).toContainText(`turbo_${name}`);
    const link = dialog.getByRole('link');
    await expect(link).toBeVisible();
    const url = await link.evaluate((a) => (a as HTMLAnchorElement).origin);
    expect(entries.has(url)).toBe(true);
    remotes.set(name, url);
  }
  await page.keyboard.press('Escape');
  await page.locator('#products .tag').click();
  await dialog.getByText('Preview catalog styles').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#products')).toHaveAttribute('data-ds', 'v2');
  await expect(page.locator('#cart')).toHaveAttribute('data-ds', 'v1');
  await page.locator('#account .chan').first().click();
  await expect(page.locator('#products')).toHaveAttribute('data-ds', 'v1');
  await page.getByRole('button', { name: 'Boundaries' }).click();
  await expect(page.locator('.inspectbar')).toBeHidden();

  for (const [name, url] of remotes) {
    await page.goto(url);
    await expect(page.locator('h1')).toHaveText(
      name === 'catalog' ? 'Catalog · Turborepo' : 'Checkout · Turborepo',
    );
    if (name === 'catalog') {
      await page.getByText('Edge Hoodie').click();
      await dialog.getByText('Add to cart', { exact: false }).click();
      await expect(page.getByRole('status')).toContainText('Edge Hoodie');
    } else {
      await page.getByLabel('Add one Edge Hoodie M').click();
      await expect(page.locator('.total')).toContainText('$230.40');
    }
  }
  expect(errors).toEqual([]);
});

test('searches, sorts and resets the catalog', async ({ page }) => {
  const { errors } = await visit(page);
  const photo = page.locator('.photo');
  const front = await photo.getAttribute('src');
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(photo).not.toHaveAttribute('src', front ?? '');
  await page.locator('#products').getByRole('button', { name: 'Apparel' }).click();
  const cards = page.locator('#products .card');
  await expect(cards).toHaveCount(3);
  await page.getByLabel('Sort products').selectOption('1');
  await expect(cards.first()).toContainText('Rolldown Studio Cap');
  const search = page.getByRole('searchbox');
  await search.fill('ZS-APP-007');
  await expect(cards).toHaveCount(1);
  await search.fill('nonexistent');
  await page.getByText('Reset Filters').click();
  await expect(cards).toHaveCount(6);
  expect(errors).toEqual([]);
});

test('adds a size, updates quantities and completes demo checkout', async ({ page }) => {
  const { errors } = await visit(page);
  await page.locator('#products').getByText('Edge Hoodie').click();
  const dialog = page.getByRole('dialog');
  await dialog.getByText('Back', { exact: true }).click();
  await expect(dialog.locator('img')).toHaveAttribute('alt', /plain back/);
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
  expect(errors).toEqual([]);
});

test('keeps all images and boundary labels in view', async ({ page }) => {
  const { errors } = await visit(page);
  await page.getByRole('button', { name: 'Boundaries' }).click();
  await page.locator('#campaign').scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      page.evaluate(() => Array.from(document.images).every((img) => img.naturalWidth > 0)),
    )
    .toBe(true);
  const fonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return Array.from(document.fonts)
      .filter((font) => font.status === 'loaded')
      .map((font) => font.family.replaceAll('"', ''));
  });
  expect(fonts).toEqual(expect.arrayContaining(['Inter', 'Roboto Condensed']));
  for (const width of [320, 390, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const clipped = await page.evaluate(() =>
      Array.from(document.querySelectorAll('body,.hero,.card,.tag,.panel,.recs,.inspectbar'))
        .filter((el) => el.scrollWidth > el.clientWidth + 1)
        .map((el) => el.className || el.tagName),
    );
    expect(clipped, `width ${width}`).toEqual([]);
  }
  expect(errors).toEqual([]);
});

test('keeps the catalog available when checkout fails', async ({ page }) => {
  await visit(page);
  await page.getByRole('button', { name: 'Boundaries' }).click();
  await page.locator('#cart .tag').click();
  const link = page.getByRole('dialog').getByRole('link');
  const origin = await link.evaluate((a) => (a as HTMLAnchorElement).origin);
  await page.route(`${origin}/remoteEntry.js*`, (route) => route.abort());
  await page.reload();
  await expect(page.locator('#cart')).toContainText('checkout remote is unavailable');
  await page.locator('#products').getByRole('button', { name: 'Accessories' }).click();
  await expect(page.locator('#products .card')).toHaveCount(2);
});

test('restores the selected product from its URL', async ({ page }) => {
  const { errors } = await visit(page);
  await page.locator('#products').getByText('Edge Hoodie').click();
  await expect(page).toHaveURL(/product=ZS-APP-001/);
  await page.reload();
  await expect(page.getByRole('dialog', { name: 'Edge Hoodie' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page).not.toHaveURL(/product=/);
  expect(errors).toEqual([]);
});
