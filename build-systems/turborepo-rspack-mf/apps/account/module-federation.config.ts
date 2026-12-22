import type { ModuleFederationPluginOptions } from '@rspack/core';

export const mfConfig: ModuleFederationPluginOptions = {
  name: 'turbo_account',
  exposes: {
    './Account': './src/Account.tsx',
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
