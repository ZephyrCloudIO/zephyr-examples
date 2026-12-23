import { test, expect, type Page } from "@playwright/test";
import { host, remotes, localEntry } from "../federation";

const entries: Record<string, string> = {};
const deployed = Boolean(process.env.STORE_URL);
const localHost = /^(localhost$|127\.|0\.0\.0\.0$|\[::1\]$)/i;

test.beforeAll(async ({ request }) => {
  const dependencies = deployed
    ? (await (await request.get("/zephyr-manifest.json")).json()).dependencies
    : {};
  for (const { name, port } of Object.values(remotes)) {
    const entry = deployed ? dependencies[name].remote_entry_url : localEntry(port);
    if (deployed) expect(new URL(entry).protocol).toBe("https:");
    entries[name] = entry;
  }
  expect(new Set(Object.values(entries)).size).toBe(5);
});

test.beforeEach(async ({ page }) => {
  if (deployed) {
    page.on("request", (request) => {
      expect.soft(new URL(request.url()).hostname).not.toMatch(localHost);
    });
  }
});

async function shop(page: Page) {
  await page.goto("/");
  await expect(page.locator("#products .card")).toHaveCount(6);
  await expect(page.getByRole("button", { name: "Split" })).toBeEnabled();
  await expect(page.locator(".recs .card")).toHaveCount(4);
  await expect(page.locator("#account")).toContainText("Release channels");
  await expect(page.locator("#cart .total")).toContainText("$160.00");
}

test("loads the five federation entries and switches scoped components", async ({ page }) => {
  const loaded = new Set<string>();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (new URL(r.url()).pathname.endsWith("/remoteEntry.js"))
      expect.soft(r.ok(), r.url()).toBe(true);
    if (r.ok()) loaded.add(r.url().split("?")[0]);
  });
  await shop(page);
  for (const entry of Object.values(entries)) expect(loaded).toContain(entry);
  await expect(page.locator(".page")).toHaveAttribute("data-ds", "v1");
  await expect(page.getByRole("button", { name: "v1.4" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#account .chan span")).toHaveText([
    "Production",
    "Canary",
    "Production",
    "Preview",
  ]);
  const toggle = page.getByRole("button", { name: "Boundaries" });
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await page.getByLabel("Add one Edge Hoodie M").click();
  await page.getByText("See How Remotes Compose").click();
  await expect(page.locator(".inspectbar")).toBeVisible();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".inspectbar span")).toHaveText([
    "host",
    "catalog",
    "product",
    "checkout",
    "account",
  ]);
  await expect(page.locator("#cart")).toHaveAttribute("data-ds", "v1");
  await expect(page.locator(".recs")).toHaveAttribute("data-ds", "v2");
  await expect(page.locator(".recs")).toHaveCSS("--accent", "#38bdf8");
  await expect(page.locator("#products .tag")).toHaveText("catalog · Vite · ds@1.4");
  await expect(page.locator(".recs .aurora-card")).toHaveCount(4);
  await expect(page.locator("#account")).toHaveAttribute("data-ds", "v2");
  await page.locator(".recs").getByText("Snapshot Ceramic Mug").click();
  await expect(page.locator("dialog .tag")).toHaveText("product · Vite · ds@2.0");
  await page.keyboard.press("Escape");
  await page.getByText("Manage channels").click();
  await page.getByRole("combobox", { name: "catalog", exact: true }).selectOption("Canary");
  for (const region of ["product", "account"]) {
    await page.getByRole("combobox", { name: region, exact: true }).selectOption("Production");
  }
  await page.getByRole("combobox", { name: "checkout", exact: true }).selectOption("Preview");
  await page.keyboard.press("Escape");
  await expect(page.locator(".recs")).toHaveAttribute("data-ds", "v1");
  await expect(page.locator("#account")).toHaveAttribute("data-ds", "v1");
  await expect(page.locator("#products .aurora-card")).toHaveCount(6);
  await expect(page.locator("#cart")).toHaveAttribute("data-ds", "v2");
  await page.getByRole("button", { name: "v2.0" }).click();
  await expect(page.locator("#cart")).toHaveAttribute("data-ds", "v2");
  await expect(page.locator(".page")).toHaveAttribute("data-ds", "v2");
  await expect(page.locator(".recs .aurora-card")).toHaveCount(4);
  await page.getByRole("button", { name: "v1.4" }).click();
  await expect(page.locator(".aurora-card")).toHaveCount(0);
  await page.getByRole("button", { name: "Split" }).click();
  await expect(page.locator("#products .aurora-card")).toHaveCount(6);
  await expect(page.locator(".recs")).toHaveAttribute("data-ds", "v1");
  await page.getByText("Inspect Config").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText(host.name);
  await expect(dialog).toContainText("@store/gear");
  for (const { name, modules } of Object.values(remotes)) {
    await expect(dialog).toContainText(name);
    await expect(dialog).toContainText(entries[name]);
    for (const id of modules) await expect(dialog).toContainText("./" + id);
  }
  if (deployed) {
    const links = await dialog
      .getByRole("link")
      .evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).hostname));
    expect(links).toHaveLength(6);
    for (const hostname of links) expect(hostname).not.toMatch(localHost);
  }
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await expect(page.locator(".count")).toHaveText("4");
  await expect(page.locator("#cart .total")).toContainText("$230.40");
  await page.getByLabel("Close", { exact: true }).click();
  await page.getByRole("button", { name: "Boundaries" }).click();
  await expect(page.locator(".inspectbar")).toBeHidden();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  expect(errors).toEqual([]);
});

test("filters, sorts and searches the catalog", async ({ page }) => {
  await shop(page);
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page.locator(".photo")).toHaveAttribute("src", /hoodie-back/);
  await page.getByRole("button", { name: "Apparel" }).click();
  const cards = page.locator("#products .card");
  await expect(cards).toHaveCount(3);
  await page.getByLabel("Sort products").selectOption("1");
  await expect(cards.first()).toContainText("Rolldown Studio Cap");
  const search = page.getByRole("searchbox");
  const shortcut = page.getByRole("button", { name: "Search gear" });
  if (await shortcut.isVisible()) {
    await shortcut.click();
    await expect(search).toBeFocused();
  }
  await search.fill("ZS-APP-007");
  await expect(cards).toHaveCount(1);
  await search.fill("nonexistent");
  await page.getByText("Reset Filters").click();
  await expect(cards).toHaveCount(6);
});

test("adds a size, updates quantities and completes demo checkout", async ({ page }) => {
  await shop(page);
  await page.locator("#products").getByText("Edge Hoodie").click();
  const dialog = page.getByRole("dialog");
  await dialog.getByText("Back", { exact: true }).click();
  await expect(dialog.locator("img")).toHaveAttribute("src", /hoodie-back/);
  await dialog.getByText("L", { exact: true }).click();
  await dialog.getByText("Add to cart", { exact: false }).click();
  await expect(page.locator(".count")).toHaveText("4");
  await expect(page.locator("#cart .total")).toContainText("$230.40");
  await page.getByLabel("Remove one Edge Hoodie L").click();
  await page.getByLabel("Add one Edge Hoodie M").click();
  await page.getByText("Proceed to Checkout").click();
  await dialog.getByText("Place demo order · $230.40").click();
  await expect(dialog).toContainText("Demo order confirmed");
  await page.keyboard.press("Escape");
  await expect(page.locator(".count")).toHaveText("0");
  await page.locator(".recs").getByText("Snapshot Ceramic Mug").click();
  await dialog.getByText("Add to cart", { exact: false }).click();
  await expect(page.locator("#cart .total")).toContainText("$19.20");
});

for (const [region, selector] of Object.entries({
  catalog: "#products",
  product: ".recs",
  account: "#account",
})) {
  test(region + " failure leaves the cart available", async ({ page }) => {
    await page.route(entries["vite_plus_" + region] + "*", (route) => route.abort());
    await page.goto("/");
    await expect(page.locator(selector)).toContainText(region + " remote is unavailable");
    await page.getByLabel("Add one Edge Hoodie M").click();
    await expect(page.locator(".count")).toHaveText("4");
    if (region !== "catalog") await expect(page.locator("#products .card")).toHaveCount(6);
  });
}

test("checkout failure leaves the catalog and account available", async ({ page }) => {
  await page.route(entries.vite_plus_checkout + "*", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator("#cart")).toContainText("checkout remote is unavailable");
  await page.getByRole("button", { name: "Accessories" }).click();
  await expect(page.locator("#products .card")).toHaveCount(2);
  await expect(page.locator("#account")).toContainText("Release channels");
});

test("design system failure keeps the built-in cards and checkout usable", async ({ page }) => {
  await page.route(entries.vite_plus_design + "*", (route) => route.abort());
  await page.goto("/");
  await expect(page.getByRole("alert")).toContainText("Design system unavailable");
  await expect(page.locator("#products .card")).toHaveCount(6);
  await page.getByLabel("Add one Edge Hoodie M").click();
  await expect(page.locator(".count")).toHaveText("4");
});

test("responsive layout keeps the complete catalog and inspector in bounds", async ({ page }) => {
  await shop(page);
  await page.getByText("See How Remotes Compose").click();
  await page.locator("#campaign").scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      page.evaluate(() => Array.from(document.images).every((img) => img.naturalWidth > 0)),
    )
    .toBe(true);
  for (const width of [320, 390, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const clipped = await page.evaluate(() =>
      Array.from(
        document.querySelectorAll("body,.remote,.hero,.card,.tag,.panel,.recs,.top,.inspectbar"),
      )
        .filter((el) => el.scrollWidth > el.clientWidth + 1)
        .map((el) => el.className || el.tagName),
    );
    expect(clipped, "width " + width).toEqual([]);
  }
});

for (const [region, { name }] of Object.entries(remotes)) {
  test("standalone " + name, async ({ page }) => {
    await page.goto(new URL(entries[name]).origin);
    const title = region === "design" ? "Design system" : region[0].toUpperCase() + region.slice(1);
    await expect(page.getByRole("heading", { name: title + " · Vite+" })).toBeVisible();
    if (region === "catalog") {
      await page.getByRole("searchbox").fill("keyboard");
      await expect(page.getByRole("article")).toHaveCount(1);
    }
    if (region === "design") {
      await expect(page.locator(".aurora-card")).toHaveCSS("--accent", "#38bdf8");
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  });
}
