import type { ModuleFederationConfig } from '@nx/module-federation';

const config: ModuleFederationConfig = {
  name: 'nx_checkout',
  exposes: {
    './Checkout': './src/Checkout.tsx',
  },
  shared: (name, config) => (name === 'react' || name === 'react-dom' ? config : false),
};
export default config;
