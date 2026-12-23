import { test, expect, type Page } from '@playwright/test';
import { localEntries, remotes } from '../shared/federation';

type Name = keyof typeof remotes;
const names = Object.keys(remotes) as Name[];
const deployed = Boolean(process.env.STORE_URL);
const entries = {} as Record<Name, string>;
const localRequests: string[] = [];

test.beforeAll(async ({ request }) => {
  const { dependencies } = await (await request.get('/zephyr-manifest.json')).json();
  await Promise.all(
    names.map(async name => {
      const url = deployed ? dependencies[name].manifest_url : localEntries[name];
      await expect(async () => {
        const response = await request.get(url);
        expect(response.ok()).toBe(true);
        const { metaData, exposes } = await response.json();
        expect(metaData.name).toBe(name);
        if (name === 'rsbuild_emerald') expect(metaData.buildInfo.buildVersion).toBe('1.4.0');
        if (name === 'rsbuild_aurora') expect(metaData.buildInfo.buildVersion).toBe('2.0.0');
        expect(metaData.buildInfo.buildName).toBe(name.replace('rsbuild_', 'nl-rsbuild-'));
        expect(exposes.map((mod: { path: string }) => mod.path).sort()).toEqual(
          remotes[name].modules.map(mod => './' + mod).sort()
        );
        entries[name] = new URL(metaData.remoteEntry.name, url).href;
        if (deployed) {
          expect(entries[name]).toMatch(/^https:\/\//);
          expect(entries[name]).toBe(dependencies[name].remote_entry_url);
        }
      }).toPass({ timeout: 45000 });
    })
  );
  expect(new Set(Object.values(entries).map(url => new URL(url).origin)).size).toBe(6);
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
  await expect(page.locator('#account')).toContainText('Release channels');
  await expect(page.locator('#cart .total')).toContainText('$160.00');
  await expect(page.locator('header .vh')).toContainText('Obsidian Emerald v1.4');
}

for (const width of [1440, 390]) {
  test('composes six remotes and preserves state at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const loaded = new Set<string>();
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.ok()) loaded.add(response.url().split('?')[0]);
    });
    await shop(page);
    const toggle = page.getByRole('button', { name: 'Boundaries' });
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('.inspectbar')).toBeHidden();
    await expect(page.locator('[data-set=v1]')).toHaveAttribute('aria-pressed', 'true');
    expect(loaded).not.toContain(entries.rsbuild_aurora);
    await page.getByLabel('Add one Edge Hoodie M').click();
    await page.getByRole('searchbox').fill('mug');
    await page.getByText('See How Remotes Compose').click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-set=split]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.inspectbar span')).toHaveText([
      'host',
      'catalog',
      'product',
      'checkout',
      'account',
    ]);
    await expect(page.locator('.recs .aurora-card')).toHaveCount(4);
    for (const entry of Object.values(entries)) expect(loaded).toContain(entry);
    for (const [selector, label] of [
      ['footer', 'host · Rsbuild · ds@1.4'],
      ['#products', 'catalog · Rsbuild · ds@1.4'],
      ['.recs', 'product · Rsbuild · ds@2.0'],
      ['#cart', 'checkout · Rsbuild · ds@1.4'],
      ['#account', 'account · Rsbuild · ds@2.0'],
    ]) {
      const tag = page.locator(selector + ' > .tag');
      await expect(tag).toBeVisible();
      await expect(tag).toHaveText(label);
    }
    await expect(page.locator('#account')).toContainText('Zephyr deployments stay unchanged.');
    await page.getByText('Manage channels').click();
    await expect(page.getByRole('dialog', { name: 'Preview themes' })).toBeVisible();
    for (const [name, channel] of [
      ['catalog', 'Canary'],
      ['product', 'Production'],
      ['checkout', 'Preview'],
      ['account', 'Production'],
    ]) {
      await page.getByRole('combobox', { name, exact: true }).selectOption(channel);
    }
    await page.keyboard.press('Escape');
    await expect(page.locator('#products .aurora-card')).toHaveCount(1);
    await expect(page.locator('.recs')).toHaveAttribute('data-ds', 'v1');
    await expect(page.locator('#account')).toHaveAttribute('data-ds', 'v1');
    await expect(page.locator('#cart')).toHaveAttribute('data-ds', 'v2');
    await expect(page.locator('#cart .btn')).toHaveCSS('border-radius', '999px');
    await page.locator('#products').getByText('Snapshot Ceramic Mug').click();
    await expect(page.locator('dialog .tag')).toHaveText('product · Rsbuild · ds@1.4');
    await page.keyboard.press('Escape');
    await page.getByText('Inspect Config').click();
    const config = page.locator('dialog pre');
    await expect(config).toContainText(entries.rsbuild_emerald);
    const settings = JSON.parse(await config.innerText());
    expect(settings.host).toEqual({ name: 'rsbuild_store', url: new URL(page.url()).origin });
    expect(settings.bundler).toBe('Rsbuild');
    expect(Object.keys(settings.remotes).sort()).toEqual([...names].sort());
    for (const name of names) {
      expect(settings.remotes[name]).toEqual({
        region: remotes[name].label,
        modules: remotes[name].modules,
        entry: entries[name],
      });
    }
    if (deployed) {
      // A Zephyr branch name can contain "localhost". Check the URL, not the branch name.
      for (const url of [settings.host.url, ...Object.values(entries)]) {
        expect(new URL(url).protocol).toBe('https:');
        expect(new URL(url).hostname).not.toMatch(/^(localhost$|127\.|0\.0\.0\.0$|\[::1\]$)/);
      }
    }
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'v2.0' }).click();
    await expect(page.locator('.remote[data-ds=v1]')).toHaveCount(0);
    await expect(page.locator('.page')).toHaveAttribute('data-ds', 'v2');
    await page.getByRole('button', { name: 'v1.4' }).click();
    await expect(page.locator('.aurora-card')).toHaveCount(0);
    await expect(page.locator('#cart .btn')).toHaveCSS('border-radius', '8px');
    await expect(page.getByRole('searchbox')).toHaveValue('mug');
    await expect(page.locator('.count')).toHaveText('4');
    await expect(page.locator('#cart .total')).toContainText('$230.40');
    await toggle.click();
    await expect(page.locator('.inspectbar')).toBeHidden();
    expect(errors).toEqual([]);
  });
}

test('keeps the active provider if the other entry fails', async ({ page }) => {
  await page.route(entries.rsbuild_aurora + '*', route => route.abort());
  await shop(page);
  await page.getByRole('button', { name: 'v2.0' }).click();
  await expect(page.getByRole('alert')).toContainText('Aurora Precision v2.0 is unavailable');
  await expect(page.locator('#cart')).toHaveAttribute('data-ds', 'v1');
  await page.getByLabel('Add one Edge Hoodie M').click();
  await expect(page.locator('.count')).toHaveText('4');
});

test('keeps built-in cards and loads v2.0 if the initial provider fails', async ({ page }) => {
  await page.route(entries.rsbuild_emerald + '*', route => route.abort());
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText('Using built-in v1.4');
  await expect(page.locator('#products .card')).toHaveCount(6);
  await page.getByRole('button', { name: 'v2.0' }).click();
  await expect(page.locator('#products .aurora-card')).toHaveCount(6);
});

for (const name of ['catalog', 'product', 'checkout', 'account'] as const) {
  test(name + ' failure leaves the other regions usable', async ({ page }) => {
    const entry = entries[`rsbuild_${name}`];
    await page.route(entry + '*', route => route.abort());
    // The deployment can still be loading its manifest when the host renders.
    await Promise.all([
      page.waitForEvent('requestfailed', request => request.url().startsWith(entry)),
      page.goto('/'),
    ]);
    await expect(page.getByRole('alert').first()).toContainText(name + ' remote is unavailable');
    if (name !== 'catalog') {
      await page.getByRole('button', { name: 'Accessories' }).click();
      await expect(page.locator('#products .card')).toHaveCount(2);
    }
    if (name !== 'checkout') {
      await page.getByLabel('Add one Edge Hoodie M').click();
      await expect(page.locator('.count')).toHaveText('4');
    }
    if (name !== 'account')
      await expect(page.locator('#account')).toContainText('Release channels');
    if (name !== 'product') await expect(page.locator('.recs .card')).toHaveCount(4);
  });
}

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

for (const width of [1440, 390]) {
  test('adds a size, updates quantities and checks out at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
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
}

test('responsive layout keeps the complete catalog and inspector in bounds', async ({ page }) => {
  await shop(page);
  await page.getByText('See How Remotes Compose').click();
  await expect(page.locator('.recs .aurora-card')).toHaveCount(4);
  await page.locator('#campaign').scrollIntoViewIfNeeded();
  await expect
    .poll(() => page.evaluate(() => Array.from(document.images).every(img => img.naturalWidth > 0)))
    .toBe(true);
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390, 561, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const clipped = await page.evaluate(() =>
      Array.from(
        document.querySelectorAll('body,.hero,.card,.tag,.inspectbar,.top,.pill,.panel,.recs')
      )
        .filter(el => el.scrollWidth > el.clientWidth + 1)
        .map(el => el.className || el.tagName)
    );
    expect(clipped, 'width ' + width).toEqual([]);
    const overlaps = await page.evaluate(() => {
      const controls = Array.from(
        document.querySelectorAll('button,a,input,select,h1,h2,h3,.inspectbar b,.inspectbar span')
      );
      return Array.from(document.querySelectorAll('.tag'))
        .filter(tag => {
          const a = tag.getBoundingClientRect();
          return (
            a.width &&
            controls.some(control => {
              const b = control.getBoundingClientRect();
              return (
                b.width &&
                a.left < b.right &&
                a.right > b.left &&
                a.top < b.bottom &&
                a.bottom > b.top
              );
            })
          );
        })
        .map(tag => tag.textContent);
    });
    expect(overlaps, 'tag overlaps at ' + width).toEqual([]);
  }
});

for (const name of names) {
  test('standalone ' + name, async ({ page }) => {
    await page.goto(new URL(entries[name]).origin);
    const { label } = remotes[name];
    if (label.startsWith('Design system')) {
      await expect(page.getByRole('heading', { name: label.split(' · ')[1] })).toBeVisible();
      await page.getByRole('button', { name: 'Edge Hoodie' }).click();
      await page.getByText('Back to collection').click();
      await expect(page.getByRole('dialog')).toHaveCount(0);
    } else {
      await expect(page.getByRole('heading', { name: label + ' · Rsbuild' })).toBeVisible();
    }
  });
}
