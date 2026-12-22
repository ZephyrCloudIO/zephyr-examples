import { expect, test, type Page } from '@playwright/test';
import host from '../host/server/zephyr-deployment.json';
import stable from '../remote/zephyr-stable.json';
import candidate from '../remote/zephyr-candidate.json';

const builds = { stable, candidate };
const server = 'http://127.0.0.1:6222';

function observe(page: Page, local = false) {
  const errors: string[] = [];
  const manifests: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.url());
  });
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (!local && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) errors.push(url.href);
    if (url.pathname === '/mf-manifest.json') manifests.push(url.origin);
  });
  return { errors, manifests };
}

async function checkLayout(page: Page) {
  await page.locator('#campaign').scrollIntoViewIfNeeded();
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((image) => image.decode()));
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(
    await page.evaluate(
      () =>
        document.fonts.check('italic 700 64px "Roboto Condensed"') &&
        document.fonts.check('14px Inter')
    )
  ).toBe(true);
}

for (const width of [1440, 390]) {
  test(`Zephyr storefront and release controls at ${width}px`, async ({ page }) => {
    const { errors, manifests } = observe(page);
    await page.setViewportSize({ width, height: 900 });
    await page.goto(host.url);
    await expect(page.locator('#release')).toContainText('Browser only');
    await expect(page.locator('[data-build="stable"]')).toHaveCount(6);
    await checkLayout(page);
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await expect(page.locator('.photo')).toHaveAttribute('src', /hoodie-back.webp/);
    await page.getByRole('button', { name: 'Apparel' }).click();
    await expect(page.locator('.card')).toHaveCount(3);
    await page.getByLabel('Sort products').selectOption('1');
    await expect(page.locator('.card').first()).toContainText('Rolldown Studio Cap');
    await page.getByLabel('Search products').fill('nothing');
    await page.getByRole('button', { name: 'Reset Filters' }).click();
    await page.getByRole('button', { name: 'Edge Hoodie', exact: true }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'L', exact: true }).click();
    await page.getByRole('button', { name: 'Add to cart' }).click();
    await expect(page.locator('.count')).toHaveText('4');
    await page.getByRole('button', { name: 'Preview candidate' }).click();
    await expect(page.locator('[data-build="candidate"]')).toHaveCount(6);
    await checkLayout(page);
    await page.locator('.card').first().getByText('Quick add').click();
    await expect(page.locator('.count')).toHaveText('5');
    await page.getByRole('button', { name: 'Remove one Edge Hoodie M' }).click();
    await expect(page.locator('.count')).toHaveText('4');

    await page.getByLabel('Canary %').fill('12');
    await page.getByRole('button', { name: 'Apply rollout' }).click();
    await expect(page.locator('[data-build="stable"]')).toHaveCount(6);
    await page.getByLabel('Bucket').fill('11');
    await page.getByRole('button', { name: 'Apply rollout' }).click();
    await expect(page.locator('[data-build="candidate"]')).toHaveCount(6);
    await page.getByRole('link', { name: 'Roll back' }).click();
    await expect(page.locator('[data-build="stable"]')).toHaveCount(6);
    await expect(page.locator('#release')).toContainText('0% canary');
    await expect(page.locator('.total')).toContainText('$230.40');
    await page.getByRole('button', { name: 'Proceed to Checkout' }).click();
    await page.getByRole('button', { name: 'Place demo order' }).click();
    await expect(page.getByRole('dialog')).toContainText('Demo order confirmed');
    await expect(page.locator('.count')).toHaveText('0');
    expect(manifests).toEqual([stable.url, candidate.url, stable.url, candidate.url, stable.url]);
    expect(errors).toEqual([]);
  });
}

for (const cohort of ['stable', 'candidate'] as const) {
  const { url } = builds[cohort];
  test(`${cohort} standalone remote and both containers`, async ({ page, request }) => {
    const { errors } = observe(page);
    for (const prefix of ['', '/server']) {
      const manifest = await request.get(url + prefix + '/mf-manifest.json');
      expect((await manifest.json()).exposes[0].name).toBe('ProductCard');
      const entry = await request.get(url + prefix + '/remoteEntry.js');
      expect(entry.ok()).toBe(true);
      expect(entry.headers()['content-type']).toContain('javascript');
    }
    await page.goto(url);
    await expect(page.locator('#release')).toContainText(`Product card remote · ${cohort}`);
    await expect(page.locator(`[data-build="${cohort}"]`)).toHaveCount(6);
    await checkLayout(page);
    await page.getByRole('button', { name: 'Edge Hoodie', exact: true }).click();
    await page.getByRole('button', { name: 'Add to cart' }).click();
    await expect(page.locator('.count')).toHaveText('4');
    expect(errors).toEqual([]);
  });

  test(`Fastify renders and hydrates the same ${cohort} build`, async ({ page, context }) => {
    const { errors, manifests } = observe(page, true);
    const value = cohort === 'candidate' ? '24' : '25';
    await context.addCookies([{ url: server, name: 'ze_bucket', value }]);
    const response = await page.goto(server + '/?preview=candidate&percent=100');
    expect(response!.headers()).toMatchObject({
      'cache-control': 'private, no-store',
      'x-zephyr-origin': host.url,
      'x-zephyr-cohort': cohort,
      'x-zephyr-remote-origin': url,
    });
    const html = await response!.text();
    expect(html).toContain('Server HTML');
    expect(html).toContain(`data-build="${cohort}"`);
    expect(html).toContain(`"remoteOrigin":"${url}"`);
    await expect(page.locator('#release')).toContainText('Hydrated');
    await expect(page.locator(`[data-build="${cohort}"]`)).toHaveCount(6);
    await expect(page.locator('#release form')).toHaveCount(0);
    await page.getByRole('button', { name: 'Add one Edge Hoodie M' }).click();
    await expect(page.locator('.count')).toHaveText('4');
    expect(manifests).toEqual([url]);
    expect(errors).toEqual([]);
  });
}

test('Fastify preview, rollback, sticky buckets and candidate failure', async ({ request }) => {
  const initial = await request.get(server);
  expect(initial.headers()['set-cookie']).toMatch(/ze_bucket=\d{1,2};.*HttpOnly/);
  const repeat = await request.get(server);
  expect(repeat.headers()['set-cookie']).toBeUndefined();
  expect(repeat.headers()['x-zephyr-cohort']).toBe(initial.headers()['x-zephyr-cohort']);
  const headers = { cookie: 'ze_bucket=99', 'x-zephyr-preview': 'candidate' };
  const preview = await request.get(server, { headers });
  expect(preview.headers()['x-zephyr-remote-origin']).toBe(candidate.url);
  const rollback = await request.get('http://127.0.0.1:6223', {
    headers: { ...headers, cookie: 'ze_bucket=0' },
  });
  expect(rollback.headers()['x-zephyr-remote-origin']).toBe(stable.url);
  // The third server allows only the stable hostname, even at a 100% rollout.
  const fallback = await request.get('http://127.0.0.1:6224');
  expect(fallback.headers()['x-zephyr-cohort']).toBe('stable');
  expect(fallback.headers()['x-zephyr-remote-origin']).toBe(stable.url);
});
