import { defineConfig } from '@playwright/test';

const baseURL = 'http://localhost:5173';
export default defineConfig({
  testDir: './tests',
  use: { baseURL, browserName: 'chromium' },
  expect: { timeout: 12000 },
  webServer: {
    command: 'pnpm dev',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 90000,
  },
});
