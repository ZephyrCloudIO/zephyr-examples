import type { ModuleFederationConfig } from '@nx/module-federation';

const config: ModuleFederationConfig = {
  name: 'nx_account',
  exposes: {
    './Account': './src/Account.tsx',
  },
  shared: (name, config) => (name === 'react' || name === 'react-dom' ? config : false),
};
export default config;
