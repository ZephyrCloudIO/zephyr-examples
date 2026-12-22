import { defineConfig } from '@playwright/test';
import stable from './remote/zephyr-stable.json';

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
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  use: { browserName: 'chromium' },
  webServer: [
    server(6222, 25, true),
    server(6223, 0, false),
    server(6224, 100, false, new URL(stable.url).hostname),
  ],
});
