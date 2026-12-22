import type { ModuleFederationConfig } from '@nx/module-federation';

const config: ModuleFederationConfig = {
  shared: (name, config) => (name === 'react' || name === 'react-dom' ? config : false),
  name: 'nx_store_host',
  remotes: ['nx_catalog', 'nx_checkout'],
};

export default config;
