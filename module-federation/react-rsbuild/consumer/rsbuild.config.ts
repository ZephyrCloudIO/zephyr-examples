import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { withZephyr } from 'zephyr-rsbuild-plugin';
import { localEntries } from './src/entries';

export default defineConfig({
  html: { title: 'NEVER LOCALHOST · Zephyr Store' },
  output: { assetPrefix: 'auto' },
  plugins: [
    pluginReact(),
    pluginModuleFederation({
      name: 'rsbuild_store',
      shareStrategy: 'loaded-first',
      remotes: {
        rsbuild_emerald: `rsbuild_emerald@${localEntries.rsbuild_emerald}`,
        rsbuild_aurora: `rsbuild_aurora@${localEntries.rsbuild_aurora}`,
      },
      shared: { react: { singleton: true }, 'react-dom': { singleton: true } },
      dts: false,
    }),
    withZephyr(),
  ],
  server: { port: 6140, strictPort: true },
});
