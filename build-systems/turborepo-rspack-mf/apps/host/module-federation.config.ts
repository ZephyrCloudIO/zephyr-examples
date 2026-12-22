import type { ModuleFederationPluginOptions } from '@rspack/core';

export const mfConfig: ModuleFederationPluginOptions = {
  name: 'turbo_store_host',
  remotes: {
    turbo_catalog: 'turbo_catalog@http://localhost:6656/remoteEntry.js',
    turbo_checkout: 'turbo_checkout@http://localhost:6657/remoteEntry.js',
  },
  filename: 'remoteEntry.js',
  shared: {
    react: {
      singleton: true,
      requiredVersion: '^19.2.0',
    },
    'react-dom': {
      singleton: true,
      requiredVersion: '^19.2.0',
    },
  },
};
