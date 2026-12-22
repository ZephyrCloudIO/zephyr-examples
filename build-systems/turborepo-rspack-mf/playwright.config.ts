import { defineConfig } from '@playwright/test';

const baseURL = process.env.STORE_URL || 'http://localhost:7420';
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
  timeout: 120000,
  expect: { timeout: 30000 },
  webServer: process.env.STORE_URL
    ? undefined
    : {
        command: 'pnpm dev',
        gracefulShutdown: { signal: 'SIGTERM', timeout: 15000 },
        url: baseURL,
        timeout: 120000,
      },
});
