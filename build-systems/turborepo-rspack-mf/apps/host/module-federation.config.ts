import type { ModuleFederationPluginOptions } from '@rspack/core';

export const mfConfig: ModuleFederationPluginOptions = {
  name: 'turbo_store_host',
  remotes: {
    turbo_catalog: 'turbo_catalog@http://localhost:7421/remoteEntry.js',
    turbo_product: 'turbo_product@http://localhost:7422/remoteEntry.js',
    turbo_checkout: 'turbo_checkout@http://localhost:7423/remoteEntry.js',
    turbo_account: 'turbo_account@http://localhost:7424/remoteEntry.js',
    turbo_design: 'turbo_design@http://localhost:7425/remoteEntry.js',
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
