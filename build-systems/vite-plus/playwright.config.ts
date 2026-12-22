import { defineConfig } from "@playwright/test";

const host = process.env.STORE_URL;
const catalog = process.env.CATALOG_URL;
if (Boolean(host) !== Boolean(catalog)) {
  throw new Error("Set both STORE_URL and CATALOG_URL to test deployments.");
}

export default defineConfig({
  testDir: "./tests",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  use: { baseURL: host || "http://127.0.0.1:6771", browserName: "chromium" },
  webServer: host
    ? undefined
    : [
        {
          command: "pnpm exec vp run vite_plus_catalog#dev",
          url: "http://127.0.0.1:6772/remoteEntry.js",
          reuseExistingServer: !process.env.CI,
        },
        {
          command: "pnpm exec vp run vite-plus-host#dev",
          url: "http://127.0.0.1:6771",
          reuseExistingServer: !process.env.CI,
        },
      ],
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 960 } } },
    {
      name: "mobile",
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
  ],
});
