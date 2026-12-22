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
    title: 'Product · Zephyr Store',
  },
  plugins: [
    pluginReact(),
    pluginModuleFederation({
      name: 'router_product',
      filename: 'remoteEntry.js',
      exposes: {
        './ProductDetail': './src/ProductDetail.tsx',
        './Recommendations': './src/Recommendations.tsx',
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
    port: 7282,
    strictPort: true,
    cors: { origin: 'http://localhost:7280' },
  },
});
