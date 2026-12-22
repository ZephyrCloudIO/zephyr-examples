import type { ModuleFederationPluginOptions } from '@rspack/core';

export const mfConfig: ModuleFederationPluginOptions = {
  name: 'turbo_catalog',
  exposes: {
    './Hero': './src/Hero.tsx',
    './Catalog': './src/Catalog.tsx',
    './ProductDetail': './src/ProductDetail.tsx',
    './Recommendations': './src/Recommendations.tsx',
    './Campaign': './src/Campaign.tsx',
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
