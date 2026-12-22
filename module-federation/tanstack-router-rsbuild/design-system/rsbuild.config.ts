import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { withZephyr } from 'zephyr-rsbuild-plugin';

export default defineConfig({
  output: {
    // Resolve chunk URLs from wherever remoteEntry is served, not the host origin
    assetPrefix: 'auto',
  },
  html: {
    title: 'Design system · Zephyr Store',
  },
  plugins: [
    pluginReact(),
    pluginModuleFederation({
      name: 'router_design',
      filename: 'remoteEntry.js',
      exposes: {
        './v1': './src/v1.tsx',
        './v2': './src/v2.tsx',
      },
      shared: {
        react: { singleton: true },
        'react-dom': { singleton: true },
      },
      dts: false,
    }),
    withZephyr(),
  ],
  dev: { lazyCompilation: false },
  server: {
    port: 7285,
    strictPort: true,
    cors: { origin: 'http://localhost:7280' },
  },
});
