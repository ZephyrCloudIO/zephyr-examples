import type { Page, expect as assertion } from '@playwright/test';

export async function checkCatalog(page: Page, expect: typeof assertion) {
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
}

export async function checkCheckout(page: Page, expect: typeof assertion) {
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
}

export async function checkAngularShopping(page: Page, expect: typeof assertion, bundler: string) {
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.locator('.photo')).toHaveAttribute('src', /hoodie-back/);
  await page.getByRole('button', { name: 'Apparel' }).click();
  const cards = page.locator('#products .card');
  await expect(cards).toHaveCount(3);
  await page.getByLabel('Sort products').selectOption('1');
  await expect(cards.first()).toContainText('Rolldown Studio Cap');
  const search = page.getByRole('searchbox');
  if (page.viewportSize()?.width === 1440) {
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
  await expect(dialog.locator('.tag')).toHaveText('product · ' + bundler + ' · ds@2.0');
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
}
