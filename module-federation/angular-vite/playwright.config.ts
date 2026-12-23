import { defineConfig } from '@playwright/test';

export default defineConfig({
  webServer: process.env['HOST_URL']
    ? undefined
    : {
        command: 'pnpm dev',
        url: 'http://localhost:7370',
        timeout: 120000,
        reuseExistingServer: !process.env['CI'],
      },
});
