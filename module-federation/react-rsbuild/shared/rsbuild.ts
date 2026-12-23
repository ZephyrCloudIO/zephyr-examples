import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { remotes, shared } from './federation';

export function storefront(
  zephyr: ReturnType<typeof import('zephyr-rsbuild-plugin').withZephyr>,
  title: string,
  port: number,
  federation: Parameters<typeof pluginModuleFederation>[0]
) {
  return defineConfig({
    html: { title },
    // Compile async entry points before the first visit to avoid a second Zephyr upload.
    dev: { lazyCompilation: false },
    output: { assetPrefix: 'auto' },
    plugins: [pluginReact(), pluginModuleFederation({ shared, dts: false, ...federation }), zephyr],
    server: { port, strictPort: true },
  });
}

export function remote(
  zephyr: Parameters<typeof storefront>[0],
  name: keyof typeof remotes,
  title: string
) {
  const { port, modules } = remotes[name];
  return storefront(zephyr, title, port, {
    name,
    filename: 'remoteEntry.js',
    exposes: Object.fromEntries(modules.map(mod => [`./${mod}`, `./src/${mod}.tsx`])),
  });
}
