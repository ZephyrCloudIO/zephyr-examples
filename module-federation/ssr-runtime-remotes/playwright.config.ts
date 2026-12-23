import { defineConfig } from '@playwright/test';
import host from './host/server/zephyr-deployment.json' with { type: 'json' };

function server(port: number, percent: number, preview: boolean, allowed = 'zephyrcloud.app') {
  return {
    command: 'node host/dist-server/server.mjs',
    url: `http://127.0.0.1:${port}/healthz`,
    env: {
      PORT: String(port),
      REMOTE_SELECTOR: '',
      CANDIDATE_SELECTOR: '',
      CANDIDATE_PERCENT: String(percent),
      ALLOW_PREVIEW: String(preview),
      ALLOWED_REMOTE_HOSTS: allowed,
    },
  };
}

export default defineConfig({
  testMatch: ['tests/**/*.spec.ts', 'host/server/render.spec.ts'],
  timeout: 120_000,
  expect: { timeout: 30_000 },
  use: { browserName: 'chromium' },
  webServer: [
    server(7246, 25, true),
    server(7247, 0, false),
    server(
      7248,
      100,
      false,
      Object.entries(host.builds)
        .filter(([name]) => name !== 'candidate')
        .map(([, pin]) => new URL(pin.url).hostname)
        .join(',')
    ),
  ],
});
