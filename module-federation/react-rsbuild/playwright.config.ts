import { defineConfig } from '@playwright/test';

const baseURL = process.env.STORE_URL ?? 'http://localhost:7200';

export default defineConfig({
  testDir: './tests',
  use: { baseURL, browserName: 'chromium' },
  expect: { timeout: process.env.STORE_URL ? 45000 : 12000 },
  timeout: process.env.STORE_URL ? 120000 : 60000,
  webServer: process.env.STORE_URL
    ? undefined
    : {
        command: 'pnpm dev',
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120000,
      },
});
