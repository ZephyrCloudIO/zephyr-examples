import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { withZephyr } from 'zephyr-rsbuild-plugin';

export default defineConfig({
  html: {
    title: 'NEVER LOCALHOST · Zephyr Store',
  },
  plugins: [
    pluginReact(),
    pluginModuleFederation({
      name: 'tanstack_router_host',
      shareStrategy: 'loaded-first',
      remotes: {
        // Only load the requested route's remote. Zephyr resolves both URLs at build time.
        catalog: 'catalog@http://localhost:6331/mf-manifest.json',
        checkout: 'checkout@http://localhost:6332/mf-manifest.json',
      },
      shared: {
        react: { singleton: true },
        'react-dom': { singleton: true },
        '@tanstack/react-router': { singleton: true },
      },
      dts: false,
    }),
    withZephyr(),
  ],
  dev: { lazyCompilation: false },
  server: {
    port: 6330,
    strictPort: true,
  },
});
