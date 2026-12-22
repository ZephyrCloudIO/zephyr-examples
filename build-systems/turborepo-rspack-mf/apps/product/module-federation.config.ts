import type { ModuleFederationPluginOptions } from '@rspack/core';

export const mfConfig: ModuleFederationPluginOptions = {
  name: 'turbo_product',
  exposes: {
    './Recommendations': './src/Recommendations.tsx',
    './ProductDetail': './src/ProductDetail.tsx',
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
