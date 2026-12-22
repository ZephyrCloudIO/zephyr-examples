import { existsSync, readFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { names, remotes, type RemoteName } from '../shared/remotes';
import { withZephyr } from 'vite-plugin-zephyr';

// Client build: uploaded to Zephyr. Its deployment is recorded for the server build.
export default defineConfig(({ command }) => {
  const builds =
    command === 'build'
      ? readBuilds()
      : Object.fromEntries(
          names.map(key => [key, { url: `http://localhost:${remotes[key].port}` }])
        );
  return {
    publicDir: '../shared/public',
    server: { port: 7240, strictPort: true },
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
            const deployment = {
              url,
              snapshotId,
              applicationUid: snapshot.application_uid,
              builds,
            };
            await writeFile(
              new URL('./server/zephyr-deployment.json', import.meta.url),
              `${JSON.stringify(deployment, null, 2)}\n`
            );
          },
        },
      }),
    ],
    define: {
      __BUILDS__: JSON.stringify(builds),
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
  };
});

function readBuilds() {
  const pins = Object.fromEntries(names.map(key => [key, readDeployment(key)]));
  const candidate = readDeployment('product', 'candidate');
  if (pins.product.url === candidate.url)
    throw new Error('The two product builds need distinct URLs.');
  return { ...pins, candidate };
}

function readDeployment(key: RemoteName, build = 'stable') {
  const folder = key === 'design' ? 'design-system' : key;
  const remoteDeployment = new URL(`../${folder}/zephyr-${build}.json`, import.meta.url);
  if (!existsSync(remoteDeployment)) {
    throw new Error(`Missing ${folder} ${build}. Run pnpm build from the example root.`);
  }
  const { url, applicationUid } = JSON.parse(readFileSync(remoteDeployment, 'utf8'));
  return { url: new URL(url).origin, applicationUid };
}
