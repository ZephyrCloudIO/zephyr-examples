import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { withZephyr } from 'zephyr-rsbuild-plugin';
import { remotes, shared } from './federation';

export function remote(name: keyof typeof remotes, title: string) {
  const { port, modules } = remotes[name];
  return defineConfig({
    html: { title },
    output: { assetPrefix: 'auto' },
    plugins: [
      pluginReact(),
      pluginModuleFederation({
        name,
        filename: 'remoteEntry.js',
        exposes: Object.fromEntries(modules.map(mod => [`./${mod}`, `./src/${mod}.tsx`])),
        shared,
        dts: false,
      }),
      withZephyr(),
    ],
    server: { port, strictPort: true },
  });
}
