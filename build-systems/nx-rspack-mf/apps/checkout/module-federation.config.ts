import type { ModuleFederationConfig } from '@nx/module-federation';

const config: ModuleFederationConfig = {
  shared: (name, config) => (name === 'react' || name === 'react-dom' ? config : false),
  name: 'nx_checkout',
  exposes: {
    './Checkout': './src/Checkout.tsx',
  },
};

export default config;
