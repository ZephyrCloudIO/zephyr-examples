import { expect, test, type Page } from "@playwright/test";

const deployed = Boolean(process.env.STORE_URL);
const catalog = process.env.CATALOG_URL || "http://127.0.0.1:6772";

function monitor(page: Page) {
  const errors: string[] = [];
  const entries: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (deployed && /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(url.hostname)) {
      errors.push(request.url());
    }
  });
  page.on("response", (response) => {
    if (response.status() >= 400) errors.push(response.url());
    if (response.ok() && new URL(response.url()).pathname === "/remoteEntry.js") {
      entries.push(response.url());
    }
  });
  return { errors, entries };
}

async function checkLayout(page: Page) {
  await expect(page.getByRole("article")).toHaveCount(6);
  await page.locator("footer, #cart").last().scrollIntoViewIfNeeded();
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((image) => image.decode()));
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

test("the host loads the catalog and completes a demo order", async ({ page }) => {
  const { errors, entries } = monitor(page);
  await page.goto("/");
  await checkLayout(page);
  let entry = new URL("/remoteEntry.js", catalog).href;
  if (deployed) {
    const response = await page.request.get("/zephyr-manifest.json");
    const { dependencies } = await response.json();
    entry = dependencies.vite_plus_catalog.remote_entry_url;
    expect(new URL(entry).protocol).toBe("https:");
    expect(new URL(entry).origin).not.toBe(new URL(page.url()).origin);
  }
  expect(entries).toContain(entry);

  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("Back").click();
  await expect(page.locator(".photo")).toHaveAttribute("alt", /plain back/);
  await button("Front").click();
  await button("Explore Vite+").click();
  await button("Show boundaries").click();
  await expect(button("Boundaries")).toHaveAttribute("aria-pressed", "true");
  await button("Boundaries").click();
  await page.getByRole("link", { name: "Shop the Drop" }).click();
  await button("Apparel").click();
  await expect(page.getByRole("article")).toHaveCount(3);
  await page.getByRole("searchbox").fill("mug");
  await button("Reset Filters").click();
  await page.getByRole("combobox").selectOption("1");
  await expect(page.getByRole("article").first()).toContainText("Snapshot Ceramic Mug");
  await button("Edge Hoodie").click();
  await button("Product only").click();
  await button("L").click();
  await button("Add to cart · $88").click();
  await expect(page.locator(".count")).toHaveText("4");
  await expect(page.locator(".total")).toContainText("$230.40");
  await button("Add one Edge Hoodie L").click();
  await expect(page.locator(".total")).toContainText("$300.80");
  await button("Remove one Edge Hoodie L").click();
  await button("Proceed to Checkout").click();
  await button("Place demo order · $230.40").click();
  await expect(page.getByRole("dialog")).toContainText("No payment was taken");
  await page.keyboard.press("Escape");
  await expect(page.locator("#cart")).toContainText("Your cart is empty");
  await expect(page.locator(".count")).toHaveText("0");
  expect(errors).toEqual([]);
});

test("the catalog runs independently", async ({ page }) => {
  const { errors } = monitor(page);
  await page.goto(catalog);
  await expect(page.getByRole("heading", { name: "Catalog · Vite+" })).toBeVisible();
  await checkLayout(page);
  await page.getByRole("searchbox").fill("keyboard");
  await expect(page.getByRole("article")).toHaveCount(1);
  await page.getByRole("button", { name: "Sub-ms Mechanical Keyboard" }).click();
  await page.getByRole("button", { name: "ANSI · Tactile" }).click();
  await page.getByRole("button", { name: "Add to cart · $189" }).click();
  await expect(page.locator("#cart")).toContainText("ANSI · Tactile");
  expect(errors).toEqual([]);
});
