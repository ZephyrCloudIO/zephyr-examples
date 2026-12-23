import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { withZephyr } from 'zephyr-rsbuild-plugin';

const dev = process.env.NODE_ENV === 'development';
function entry(name: string, port: number) {
  return `${name}@${dev ? 'http://localhost:' + port : '/' + name}/mf-manifest.json`;
}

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
        router_catalog: entry('router_catalog', 7281),
        router_product: entry('router_product', 7282),
        router_checkout: entry('router_checkout', 7283),
        router_account: entry('router_account', 7284),
        router_design: entry('router_design', 7285),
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
