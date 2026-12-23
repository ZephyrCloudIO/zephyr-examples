import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { withZephyr } from 'zephyr-rsbuild-plugin';

type RemoteOptions = {
  title: string;
  port: number;
  name: string;
  exposes: Record<string, string>;
  shareRouter?: boolean;
};

export function remoteConfig({ title, port, name, exposes, shareRouter }: RemoteOptions) {
  return defineConfig({
    html: { title: title + ' · Zephyr Store' },
    output: { assetPrefix: 'auto' },
    plugins: [
      pluginReact(),
      pluginModuleFederation({
        name,
        filename: 'remoteEntry.js',
        exposes,
        shared: {
          react: { singleton: true },
          'react-dom': { singleton: true },
          // The catalog reads the host's route and search parameters.
          ...(shareRouter && { '@tanstack/react-router': { singleton: true } }),
        },
        dts: false,
      }),
      withZephyr(),
    ],
    // Compile the standalone bootstraps before their first visit.
    dev: { lazyCompilation: false },
    server: { port, strictPort: true, cors: { origin: 'http://localhost:7280' } },
  });
}
