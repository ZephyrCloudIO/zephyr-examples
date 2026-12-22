import type { ModuleFederationConfig } from '@nx/module-federation';

const config: ModuleFederationConfig = {
  shared: (name, config) => (name === 'react' || name === 'react-dom' ? config : false),
  name: 'nx_catalog',
  exposes: {
    './Hero': './src/Hero.tsx',
    './Catalog': './src/Catalog.tsx',
    './ProductDetail': './src/ProductDetail.tsx',
    './Recommendations': './src/Recommendations.tsx',
    './Campaign': './src/Campaign.tsx',
  },
};

export default config;
