import { expect, test, type Page } from '@playwright/test';
import host from '../host/server/zephyr-deployment.json' with { type: 'json' };
import { names, fixedNames, remotes } from '../shared/remotes';

const { product: stable, candidate } = host.builds;
const builds = { stable, candidate };
const pinned = fixedNames.map(name => host.builds[name].url);
const server = 'http://127.0.0.1:7246';

function observe(page: Page, local = false) {
  const errors: string[] = [];
  const manifests: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('response', response => {
    if (response.status() >= 400) errors.push(response.url());
  });
  page.on('request', request => {
    const url = new URL(request.url());
    if (!local && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) errors.push(url.href);
    if (url.pathname === '/mf-manifest.json') manifests.push(url.origin);
  });
  return { errors, manifests };
}

async function checkLayout(page: Page) {
  if (await page.locator('#campaign').count())
    await page.locator('#campaign').scrollIntoViewIfNeeded();
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(image => image.decode()));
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
    await expect(page.locator('#products .card')).toHaveCount(3);
    await page.getByLabel('Sort products').selectOption('1');
    await expect(page.locator('#products .card').first()).toContainText('Rolldown Studio Cap');
    await page.getByLabel('Search products').fill('nothing');
    await page.getByRole('button', { name: 'Reset Filters' }).click();
    await page
      .locator('#products')
      .getByRole('button', { name: 'Edge Hoodie', exact: true })
      .click();
    await page.getByRole('dialog').getByText('Back', { exact: true }).click();
    await expect(page.getByRole('dialog').locator('img')).toHaveAttribute('src', /hoodie-back/);
    await page.getByRole('dialog').getByRole('button', { name: 'L', exact: true }).click();
    await page.getByRole('button', { name: 'Add to cart' }).click();
    await expect(page.locator('.count')).toHaveText('4');
    await page.getByRole('button', { name: 'Preview candidate' }).click();
    await expect(page.locator('[data-build="candidate"]')).toHaveCount(6);
    await checkLayout(page);
    await page.locator('#products .card').first().getByText('Quick add').click();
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
    expect(manifests.filter(origin => !pinned.includes(origin))).toEqual([
      stable.url,
      candidate.url,
      stable.url,
      candidate.url,
      stable.url,
    ]);
    expect(errors).toEqual([]);
  });
}

for (const cohort of ['stable', 'candidate'] as const) {
  const { url } = builds[cohort];
  test(`Fastify renders and hydrates the same ${cohort} build`, async ({ page, context }) => {
    const { errors, manifests } = observe(page, true);
    await page.setViewportSize({ width: cohort === 'candidate' ? 390 : 1440, height: 900 });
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
    expect(html).toContain(`src="${host.url}/assets/`);
    expect(html).toContain(`href="${host.url}/assets/`);
    expect(html).toContain(`data-build="${cohort}"`);
    expect(html).toContain(`"remoteOrigin":"${url}"`);
    await expect(page.locator('#release')).toContainText('Hydrated');
    await expect(page.locator(`[data-build="${cohort}"]`)).toHaveCount(6);
    await expect(page.locator('#release form')).toHaveCount(0);
    await page.getByRole('button', { name: 'Add one Edge Hoodie M' }).click();
    await expect(page.locator('.count')).toHaveText('4');
    for (const text of [
      'Frequently Federated Together',
      'Proceed to Checkout',
      'Release channels',
      'See How Remotes Compose',
    ]) {
      expect(html).toContain(text);
    }
    expect(manifests.sort()).toEqual([...pinned, url].sort());
    await page.getByText('See How Remotes Compose').click();
    await expect(page.locator('.recs .aurora-card')).toHaveCount(4);
    await page.getByText('Inspect Config').click();
    await expect(page.getByRole('dialog')).toContainText(url + '/server/mf-manifest.json');
    await page.keyboard.press('Escape');
    await checkLayout(page);
    await page.getByRole('button', { name: 'Proceed to Checkout' }).click();
    await page.getByRole('button', { name: 'Place demo order' }).click();
    await expect(page.getByRole('dialog')).toContainText('Demo order confirmed');
    await expect(page.locator('.count')).toHaveText('0');
    expect(errors).toEqual([]);
  });
}

test('concurrent Fastify requests keep each visitor on the selected build', async ({ request }) => {
  await Promise.all(
    Array.from({ length: 20 }, async (_, index) => {
      const bucket = index % 2 ? 24 : 25;
      const cohort = bucket === 24 ? 'candidate' : 'stable';
      const response = await request.get(server, { headers: { cookie: 'ze_bucket=' + bucket } });
      const html = await response.text();
      expect(response.status()).toBe(200);
      expect(response.headers()['x-zephyr-cohort']).toBe(cohort);
      expect(response.headers()['x-zephyr-remote-origin']).toBe(builds[cohort].url);
      expect(html).toContain(`"remoteOrigin":"${builds[cohort].url}"`);
      expect(html.match(/data-build="[^"]+"/g)).toEqual(Array(6).fill(`data-build="${cohort}"`));
    })
  );
});

test('Fastify reports a client fallback if the browser loses a remote', async ({ page }) => {
  await page.route(host.builds.account.url + '/remoteEntry.js*', route => route.abort());
  const response = await page.goto(server);
  expect(await response!.text()).toContain('Release channels');
  await expect(page.locator('#release')).toContainText('Client fallback');
  await expect(page.locator('#account')).toContainText('account remote is unavailable');
  await page.getByLabel('Add one Edge Hoodie M').click();
  await expect(page.locator('.count')).toHaveText('4');
});

test('Fastify preview, rollback, sticky buckets and candidate failure', async ({ request }) => {
  const initial = await request.get(server);
  expect(initial.headers()['set-cookie']).toMatch(/ze_bucket=\d{1,2};.*HttpOnly/);
  const repeat = await request.get(server);
  expect(repeat.headers()['set-cookie']).toBeUndefined();
  expect(repeat.headers()['x-zephyr-cohort']).toBe(initial.headers()['x-zephyr-cohort']);
  const headers = { cookie: 'ze_bucket=99', 'x-zephyr-preview': 'candidate' };
  const preview = await request.get(server, { headers });
  expect(preview.headers()['x-zephyr-remote-origin']).toBe(candidate.url);
  // Both servers start cold. A slow download can outlive the first render.
  // In that case verify the degraded HTML and require recovery on the next request.
  async function expectStable(port: number, headers?: Record<string, string>) {
    const url = `http://127.0.0.1:${port}`;
    let response = await request.get(url, { headers });
    if (response.headers()['x-zephyr-cohort'] === 'none') {
      const html = await response.text();
      expect(response.status()).toBe(200);
      expect(html).toContain('"remoteOrigin":null');
      expect(html).not.toContain('data-build=');
      response = await request.get(url, { headers });
    }
    expect(response.headers()['x-zephyr-cohort']).toBe('stable');
    expect(response.headers()['x-zephyr-remote-origin']).toBe(stable.url);
    expect(await response.text()).toContain('data-build="stable"');
  }

  await expectStable(7247, { ...headers, cookie: 'ze_bucket=0' });
  // The third server excludes the candidate hostname even at a 100% rollout.
  await expectStable(7248);
});

for (const key of [...names, 'candidate'] as const) {
  const { url } = host.builds[key];
  const region = key === 'candidate' ? 'product' : key;
  test(`${key} standalone page, browser and Node containers`, async ({ page, request }) => {
    const { errors } = observe(page);
    for (const prefix of ['', '/server']) {
      const manifest = await request.get(url + prefix + '/mf-manifest.json');
      const { name, exposes } = await manifest.json();
      expect(name).toBe(remotes[region].name);
      expect(exposes.map((item: { name: string }) => item.name).sort()).toEqual(
        [...remotes[region].modules].sort()
      );
      const entry = await request.get(url + prefix + '/remoteEntry.js');
      expect(entry.ok()).toBe(true);
      expect(entry.headers()['content-type']).toContain('javascript');
    }
    await page.goto(url);
    const title = region === 'design' ? 'Design system' : region[0].toUpperCase() + region.slice(1);
    await expect(page.getByRole('heading', { name: title + ' · Rsbuild' })).toBeVisible();
    await checkLayout(page);
    if (region === 'product') {
      await expect(page.locator('[data-build]')).toHaveAttribute(
        'data-build',
        key === 'product' ? 'stable' : 'candidate'
      );
      await page.getByText('Add to cart').click();
      await expect(page.getByRole('status')).toHaveText('4 items in cart');
    }
    expect(errors).toEqual([]);
  });
}

for (const width of [1440, 390]) {
  test(`inspect and switch the five deployments at ${width}px`, async ({ page }) => {
    const { errors, manifests } = observe(page);
    const entries = new Set<string>();
    page.on('response', response => {
      if (response.ok() && new URL(response.url()).pathname === '/remoteEntry.js')
        entries.add(new URL(response.url()).origin);
    });
    await page.setViewportSize({ width, height: 900 });
    await page.goto(host.url);
    const toggle = page.getByRole('button', { name: 'Boundaries' });
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('.page')).toHaveAttribute('data-ds', 'v1');
    await expect(page.locator('.recs .card')).toHaveCount(4);
    await expect(page.locator('#cart .total')).toContainText('$160.00');
    const origins = names.map(name => host.builds[name].url);
    expect(entries).toEqual(new Set(origins));
    expect(manifests.sort()).toEqual(origins.sort());
    await page.getByLabel('Add one Edge Hoodie M').click();
    await page.getByText('See How Remotes Compose').click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.inspectbar')).toBeVisible();
    await expect(page.locator('.inspectbar span')).toHaveText([
      'host',
      'catalog',
      'product',
      'checkout',
      'account',
    ]);
    await expect(page.locator('#products .tag')).toHaveText('catalog · Rsbuild · ds@1.4');
    await expect(page.locator('.recs .aurora-card')).toHaveCount(4);
    await expect(page.locator('#cart')).toHaveAttribute('data-ds', 'v1');
    await expect(page.locator('#account')).toHaveAttribute('data-ds', 'v2');
    await page.getByText('Manage channels').click();
    for (const [name, channel] of Object.entries({
      catalog: 'Canary',
      checkout: 'Preview',
      product: 'Production',
      account: 'Production',
    })) {
      await page.getByRole('combobox', { name, exact: true }).selectOption(channel);
    }
    await page.keyboard.press('Escape');
    await expect(page.locator('#products .aurora-card')).toHaveCount(6);
    await expect(page.locator('#cart')).toHaveAttribute('data-ds', 'v2');
    await expect(page.locator('#account')).toHaveAttribute('data-ds', 'v1');
    await expect(page.locator('.recs')).toHaveAttribute('data-ds', 'v1');
    await page.getByRole('button', { name: 'v2.0' }).click();
    await expect(page.locator('.aurora-card')).toHaveCount(10);
    await page.getByRole('button', { name: 'v1.4' }).click();
    await expect(page.locator('.aurora-card')).toHaveCount(0);
    await page.getByRole('button', { name: 'Split' }).click();
    await expect(page.locator('.count')).toHaveText('4');
    await expect(page.locator('#cart .total')).toContainText('$230.40');
    await page.getByText('Inspect Config').click();
    const config = page.getByRole('dialog');
    await expect(config).not.toContainText('localhost');
    await expect(config).toContainText(host.url);
    for (const name of names) {
      await expect(config).toContainText(host.builds[name].url);
      for (const id of remotes[name].modules)
        await expect(config).toContainText(`${remotes[name].name}/${id}`);
    }
    await page.getByRole('button', { name: 'Close', exact: true }).click();
    await toggle.click();
    await expect(page.locator('.inspectbar')).toBeHidden();
    await page.locator('.recs').getByText('Snapshot Ceramic Mug').click();
    await page.getByText('Add to cart').click();
    await expect(page.locator('.count')).toHaveText('5');
    expect(errors).toEqual([]);
  });
}

test('inspector and catalog stay inside the viewport', async ({ page }) => {
  await page.goto(host.url);
  await page.getByText('See How Remotes Compose').click();
  for (const width of [320, 390, 768, 861, 1024, 1241, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await checkLayout(page);
    const clipped = await page.evaluate(() =>
      Array.from(document.querySelectorAll('body,.hero,.card,.tag,.panel,.recs,.top,.inspectbar'))
        .filter(el => el.scrollWidth > el.clientWidth + 1)
        .map(el => el.className)
    );
    expect(clipped, 'width ' + width).toEqual([]);
  }
});

for (const key of names) {
  test(`isolates a failed ${key} entry`, async ({ page }) => {
    await page.route(host.builds[key].url + '/remoteEntry.js*', route => route.abort());
    await page.goto(host.url);
    await expect(page.getByRole('alert').first()).toContainText(
      key === 'design' ? 'Design system unavailable' : key + ' remote is unavailable'
    );
    if (key !== 'catalog') {
      await page.getByRole('button', { name: 'Accessories' }).click();
      await expect(page.locator('#products .card')).toHaveCount(2);
    }
    if (key !== 'account') await expect(page.locator('#account')).toContainText('Release channels');
    if (key !== 'checkout') {
      await page.getByLabel('Add one Edge Hoodie M').click();
      await expect(page.locator('.count')).toHaveText('4');
    }
  });
}
