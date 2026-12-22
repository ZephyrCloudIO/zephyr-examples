const { defineConfig } = require('@playwright/test');

const baseURL = process.env.STORE_URL || 'http://localhost:6441';

module.exports = defineConfig({
  testDir: './tests',
  use: { baseURL, browserName: 'chromium' },
  expect: { timeout: 15000 },
  webServer: process.env.STORE_URL
    ? undefined
    : {
        command: 'pnpm dev',
        url: baseURL,
        timeout: 90000,
      },
});
