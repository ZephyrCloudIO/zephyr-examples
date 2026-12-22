import type { ModuleFederationPluginOptions } from '@rspack/core';

export const mfConfig: ModuleFederationPluginOptions = {
  name: 'turbo_design',
  exposes: {
    './v1': './src/v1.tsx',
    './v2': './src/v2.tsx',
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
