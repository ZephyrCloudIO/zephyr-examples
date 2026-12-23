import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { writeFile } from 'node:fs/promises';
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import {
  pluginModuleFederation,
  type ModuleFederationOptions,
} from '@module-federation/rsbuild-plugin';
import { withZephyr } from 'zephyr-rsbuild-plugin';

import { remotes, type RemoteName } from './shared/remotes';

const publicAssets = join(dirname(createRequire(import.meta.url).resolve('zephyr-examples-storefront/package.json')), 'dist/public');

export function remoteConfig(region: RemoteName) {
  const { name, port, modules } = remotes[region];
  const federation: ModuleFederationOptions = {
    name,
    filename: 'remoteEntry.js',
    exposes: Object.fromEntries(modules.map(id => [`./${id}`, `./src/${id}.tsx`])),
    // The host provides React, on its server and in the browser.
    shared: {
      react: { singleton: true },
      'react-dom': { singleton: true },
    },
    dts: false,
  };

  return defineConfig(({ envMode, command }) => {
    const build = envMode === 'candidate' ? 'candidate' : 'stable';
    return {
      source: {
        define: { __CARD_BUILD__: JSON.stringify(build) },
      },
      output: {
        // Resolve chunk URLs from wherever remoteEntry is served, not the host origin
        assetPrefix: 'auto',
      },
      html: {
        title: `NEVER LOCALHOST · ${region}`,
        favicon: join(publicAssets, 'zephyr.svg'),
      },
      // The same container is built twice: for browsers, and for Node so a host
      // server can render it. Zephyr uploads both into one deployment, with the
      // Node build under /server/.
      environments: {
        web: {
          source: { entry: { index: './src/App.tsx' } },
          // Emit images in the compilation so the Zephyr plugin sees them before upload.
          output: { copy: [{ from: join(publicAssets, 'images'), to: 'images' }] },
        },
        node: {
          // The federation plugin emits the Node container. Rspack otherwise
          // looks for a standalone entry at ./src.
          tools: {
            rspack(config) {
              config.entry = {};
            },
          },
          output: {
            target: 'node',
            distPath: { root: 'dist/server' },
            // Rsbuild leaves Node builds unminified by default. This one is served
            // publicly from the Zephyr edge like the browser build, so minify it too.
            minify: true,
          },
        },
      },
      plugins: [
        pluginReact(),
        // Resolve shared React before running each standalone page.
        pluginModuleFederation({ ...federation, experiments: { asyncStartup: true } }),
        pluginModuleFederation(federation, { target: 'node', environment: 'node' }),
        withZephyr({
          // A Node build would otherwise make this an SSR deployment that Zephyr
          // runs itself. Here the host's own server does the rendering.
          snapshotType: 'csr',
          hooks: {
            // Tell the host which deployment of this remote it was built with.
            async onDeployComplete({ url, snapshot }) {
              if (command !== 'build') return;
              const deployment = { applicationUid: snapshot.application_uid, url };
              await writeFile(`zephyr-${build}.json`, `${JSON.stringify(deployment, null, 2)}\n`);
            },
          },
        }),
      ],
      server: {
        publicDir: { name: publicAssets, copyOnBuild: false },
        port,
      },
    };
  });
}
