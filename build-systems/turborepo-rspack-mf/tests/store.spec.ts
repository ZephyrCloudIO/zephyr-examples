import { expect, type Page, test } from '@playwright/test';

async function visit(page: Page) {
  const entries = new Set<string>();
  const errors: string[] = [];
  const localRequests: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => {
    const { hostname } = new URL(request.url());
    if (process.env.STORE_URL && /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(hostname)) {
      localRequests.push(request.url());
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
  await expect(page.getByRole('button', { name: 'Split' })).toBeEnabled();
  await expect(page.locator('#account .chan')).toHaveCount(4);
  expect(entries.size).toBe(5);
  if (!process.env.STORE_URL) {
    for (const origin of entries) expect(new URL(origin).hostname).toBe('localhost');
  }
  expect(entries.has(new URL(page.url()).origin)).toBe(false);
  return { entries, errors, localRequests };
}

const regions = ['catalog', 'product', 'checkout', 'account'];
const remotes = [...regions, 'design'];

test('inspects the build graph and opens every deployment', async ({ page }) => {
  const { entries, errors, localRequests } = await visit(page);
  await page.getByRole('button', { name: 'Inspect Config' }).click();
  const dialog = page.getByRole('dialog', { name: 'Federation config' });
  await expect(dialog).toContainText('Turborepo');
  const urls = new Map<string, string>();
  for (const name of ['host', ...remotes]) {
    const row = dialog.locator(`[data-project="${name}"]`);
    await expect(row).toContainText(`turbo_${name === 'host' ? 'store_host' : name} · Rspack`);
    await expect(row).toContainText(`apps/${name}`);
    await expect(row).toContainText('pnpm');
    const link = row.getByRole('link');
    await expect(link).toBeVisible();
    const origin = await link.evaluate((a) => (a as HTMLAnchorElement).origin);
    if (name === 'host') expect(origin).toBe(new URL(page.url()).origin);
    else urls.set(name, origin);
  }
  expect(new Set(urls.values())).toEqual(entries);
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  if (process.env.STORE_URL)
    await expect(dialog.getByText('Zephyr deployment', { exact: false })).toHaveCount(6);
  await page.keyboard.press('Escape');
  for (const [name, url] of urls) {
    await page.goto(url);
    const title = name === 'design' ? 'Design system' : name[0].toUpperCase() + name.slice(1);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(`${title} · Turborepo`);
    if (name === 'catalog') {
      await page.getByText('Edge Hoodie').click();
      await expect(page.getByRole('dialog')).toContainText('Open the host');
    } else if (name === 'checkout') {
      await page.getByLabel('Add one Edge Hoodie M').click();
      await expect(page.locator('.total')).toContainText('$230.40');
    } else if (name === 'product') {
      await page.getByText('Add to cart', { exact: false }).click();
      await expect(page.getByRole('status')).toContainText('4 items');
    } else if (name === 'account') {
      await page.getByText('Manage channels').click();
      await expect(page.getByRole('combobox')).toHaveCount(4);
    } else await expect(page.locator('.samples .card')).toHaveCount(2);
  }
  expect(errors).toEqual([]);
  expect(localRequests).toEqual([]);
});

test('switches versions and release channels without resetting the cart', async ({ page }) => {
  const { errors, localRequests } = await visit(page);
  const toggle = page.getByRole('button', { name: 'Boundaries' });
  const selector = page.getByRole('group', { name: 'Design system version' });
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(selector.getByText('v1.4')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.remote[data-ds="v2"]')).toHaveCount(0);
  await page.getByLabel('Add one Edge Hoodie M').click();
  await page.getByText('See How Remotes Compose').click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(selector.getByText('Split')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.inspectbar span')).toHaveText(['host', ...regions]);
  await expect(page.locator('#account .chan span')).toHaveText([
    'Production',
    'Canary',
    'Production',
    'Preview',
  ]);
  for (const name of regions) {
    const region = page.locator(`.remote[data-region="${name}"]`).first();
    const v2 = name === 'product' || name === 'account';
    await expect(region).toHaveAttribute('data-ds', v2 ? 'v2' : 'v1');
    await expect(region).toHaveCSS('--accent', v2 ? '#38bdf8' : '#10b981');
    await expect(region.locator('.tag')).toHaveText(`${name} · Rspack · ds@${v2 ? '2.0' : '1.4'}`);
    expect(await region.evaluate((el) => getComputedStyle(el, '::after').outlineStyle)).toBe(
      'dashed',
    );
  }
  await page.locator('.recs .tag').click();
  await expect(page.locator('[data-project]').first()).toHaveAttribute('data-project', 'product');
  await page.keyboard.press('Escape');
  await expect(page.locator('.aurora-card')).toHaveCount(4);
  await selector.getByText('v2.0').click();
  await expect(page.locator('.aurora-card')).toHaveCount(10);
  await expect(page.locator('.page')).toHaveAttribute('data-ds', 'v2');
  await selector.getByText('v1.4').click();
  await expect(page.locator('.aurora-card')).toHaveCount(0);
  await page.getByText('Manage channels').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(
    await page.getByRole('dialog').evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  ).toBe(true);
  for (const name of regions) {
    const usePreview = name === 'catalog' || name === 'checkout';
    await page
      .getByRole('dialog')
      .getByRole('combobox', { name, exact: true })
      .selectOption(usePreview ? 'Preview' : 'Production');
    await expect(page.locator(`.remote[data-region="${name}"]`).first()).toHaveAttribute(
      'data-ds',
      usePreview ? 'v2' : 'v1',
    );
  }
  await page.keyboard.press('Escape');
  await expect(selector.getByText('Split')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#cart .total')).toContainText('$230.40');
  await expect(page.locator('.count')).toHaveText('4');
  await toggle.click();
  await expect(page.locator('.inspectbar')).toBeHidden();
  expect(errors).toEqual([]);
  expect(localRequests).toEqual([]);
});

test('searches, sorts and resets the catalog', async ({ page }) => {
  const { errors, localRequests } = await visit(page);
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
  expect(localRequests).toEqual([]);
});

test('adds a size, updates quantities and completes demo checkout', async ({ page }) => {
  const { errors, localRequests } = await visit(page);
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
  expect(localRequests).toEqual([]);
});

test('keeps all images and boundary labels in view', async ({ page }) => {
  const { errors, localRequests } = await visit(page);
  await page.getByText('See How Remotes Compose').click();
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
      Array.from(
        document.querySelectorAll('body,.hero,.card,.tag,.panel,.recs,.inspectbar,.ds,.top'),
      )
        .filter((el) => el.scrollWidth > el.clientWidth + 1)
        .map((el) => el.className || el.tagName),
    );
    expect(clipped, `width ${width}`).toEqual([]);
  }
  expect(errors).toEqual([]);
  expect(localRequests).toEqual([]);
});

for (const name of remotes) {
  test(`isolates a failed ${name} remote`, async ({ page }) => {
    const { localRequests } = await visit(page);
    await page.getByRole('button', { name: 'Inspect Config' }).click();
    const origin = await page
      .locator(`[data-project="${name}"] a`)
      .evaluate((a) => (a as HTMLAnchorElement).origin);
    await page.route(`${origin}/remoteEntry.js*`, (route) => route.abort());
    await page.reload();
    if (name === 'design') {
      await expect(page.getByRole('alert')).toContainText('Using built-in v1.4');
      await expect(page.getByText('Split', { exact: true })).toBeDisabled();
    } else
      await expect(page.locator(`.remote[data-region="${name}"]`).first()).toContainText(
        `${name} remote is unavailable`,
      );
    if (name !== 'catalog') {
      await page.locator('#products').getByRole('button', { name: 'Accessories' }).click();
      await expect(page.locator('#products .card')).toHaveCount(2);
    }
    if (name !== 'checkout') {
      await page.getByLabel('Add one Edge Hoodie M').click();
      await expect(page.locator('#cart .total')).toContainText('$230.40');
    }
    expect(localRequests).toEqual([]);
  });
}
test('restores the selected product from its URL', async ({ page }) => {
  const { errors, localRequests } = await visit(page);
  await page.locator('#products').getByText('Edge Hoodie').click();
  await expect(page).toHaveURL(/product=ZS-APP-001/);
  await page.reload();
  await expect(page.getByRole('dialog', { name: 'Edge Hoodie' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page).not.toHaveURL(/product=/);
  expect(errors).toEqual([]);
  expect(localRequests).toEqual([]);
});
