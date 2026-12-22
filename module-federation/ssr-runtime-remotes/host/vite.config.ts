import { existsSync, readFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { withZephyr } from 'vite-plugin-zephyr';

// Client build: uploaded to Zephyr. Its deployment is recorded for the server build.
export default defineConfig(({ command }) => ({
  publicDir: '../shared/public',
  server: { port: 6220 },
  plugins: [
    react(),
    withZephyr({
      // Keep this a static snapshot; rendering happens on our own server.
      snapshotType: 'csr',
      hooks: {
        // Runs once the upload finishes. `url` is this build's immutable version URL.
        // The server build bundles this file, so every server deploy renders into
        // the exact client build it was built with.
        async onDeployComplete({ url, snapshotId, snapshot }) {
          if (command !== 'build') return;
          const deployment = { url, snapshotId, applicationUid: snapshot.application_uid };
          await writeFile(
            new URL('./server/zephyr-deployment.json', import.meta.url),
            `${JSON.stringify(deployment, null, 2)}\n`
          );
        },
      },
    }),
  ],
  define: {
    __PRODUCT_BUILDS__: JSON.stringify(
      command === 'build' ? readBuilds() : { stable: 'http://localhost:6221' }
    ),
    // Leaves the federation runtime's Node.js code out of the browser bundle.
    ENV_TARGET: JSON.stringify('web'),
  },
  experimental: {
    // Assets live on the Zephyr origin, not the page origin: resolve URLs emitted
    // inside JS against the script's own URL.
    renderBuiltUrl(_filename, { hostType }) {
      return hostType === 'js' ? { relative: true } : undefined;
    },
  },
}));

function readBuilds() {
  const stable = readRemoteUrl('stable');
  const candidate = readRemoteUrl('candidate');
  if (stable === candidate) throw new Error('The two product card builds need distinct URLs.');
  return { stable, candidate };
}

function readRemoteUrl(build: string): string {
  const remoteDeployment = new URL(`../remote/zephyr-${build}.json`, import.meta.url);
  if (!existsSync(remoteDeployment)) {
    throw new Error('Deploy the remote first: run `pnpm build` from the example root.');
  }
  return new URL(JSON.parse(readFileSync(remoteDeployment, 'utf8')).url).origin;
}
