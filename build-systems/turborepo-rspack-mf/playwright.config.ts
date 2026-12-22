import { defineConfig } from '@playwright/test';

const baseURL = process.env.STORE_URL || 'http://localhost:6655';
export default defineConfig({
  testDir: './tests',
  use: { baseURL, browserName: 'chromium' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 960 } } },
    {
      name: 'mobile',
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
  ],
  timeout: 60000,
  expect: { timeout: 15000 },
  webServer: process.env.STORE_URL
    ? undefined
    : {
        command: 'pnpm dev',
        url: baseURL,
        timeout: 120000,
      },
});
