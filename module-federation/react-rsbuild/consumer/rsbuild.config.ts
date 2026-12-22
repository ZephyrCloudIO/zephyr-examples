import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { withZephyr } from 'zephyr-rsbuild-plugin';
import { host, localEntries, shared } from '../shared/federation';

export default defineConfig({
  html: { title: 'NEVER LOCALHOST · Zephyr Store' },
  output: { assetPrefix: 'auto' },
  plugins: [
    pluginReact(),
    pluginModuleFederation({
      name: host,
      shareStrategy: 'loaded-first',
      remotes: Object.fromEntries(
        Object.entries(localEntries).map(([name, url]) => [name, `${name}@${url}`])
      ),
      shared,
      dts: false,
    }),
    withZephyr(),
  ],
  server: { port: 7200, strictPort: true },
});
