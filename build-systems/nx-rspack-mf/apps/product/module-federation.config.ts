import type { ModuleFederationConfig } from '@nx/module-federation';

const config: ModuleFederationConfig = {
  name: 'nx_product',
  exposes: {
    './Recommendations': './src/Recommendations.tsx',
    './ProductDetail': './src/ProductDetail.tsx',
  },
  shared: (name, config) => (name === 'react' || name === 'react-dom' ? config : false),
};
export default config;
