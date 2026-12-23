import { defineConfig } from '@playwright/test';

const baseURL = process.env.STORE_URL ?? 'http://localhost:7280';

export default defineConfig({
  timeout: 60000,
  testDir: './tests',
  use: { baseURL, browserName: 'chromium' },
  expect: { timeout: 12000 },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 960 } } },
    {
      name: 'mobile',
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
  ],
  webServer: process.env.STORE_URL
    ? undefined
    : {
        command: 'pnpm dev',
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 90000,
      },
});
