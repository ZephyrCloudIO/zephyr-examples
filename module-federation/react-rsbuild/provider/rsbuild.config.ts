import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { withZephyr } from 'zephyr-rsbuild-plugin';

export default defineConfig({
  html: { title: 'Obsidian Emerald · v1.4' },
  output: { assetPrefix: 'auto' },
  plugins: [
    pluginReact(),
    pluginModuleFederation({
      name: 'rsbuild_emerald',
      filename: 'remoteEntry.js',
      exposes: { './design': './src/design.tsx' },
      shared: { react: { singleton: true }, 'react-dom': { singleton: true } },
      dts: false,
    }),
    withZephyr(),
  ],
  server: { port: 6141, strictPort: true },
});
