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
        router_catalog: 'router_catalog@http://localhost:7281/mf-manifest.json',
        router_product: 'router_product@http://localhost:7282/mf-manifest.json',
        router_checkout: 'router_checkout@http://localhost:7283/mf-manifest.json',
        router_account: 'router_account@http://localhost:7284/mf-manifest.json',
        router_design: 'router_design@http://localhost:7285/mf-manifest.json',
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
  // Lazy compilation replaces the host manifest's module names with UNKNOWN.
  dev: { lazyCompilation: false },
  server: {
    port: 7280,
    strictPort: true,
  },
});
