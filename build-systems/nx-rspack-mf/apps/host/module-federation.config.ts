import type { ModuleFederationConfig } from '@nx/module-federation';

const config: ModuleFederationConfig = {
  name: 'nx_store_host',
  remotes: ['nx_catalog', 'nx_product', 'nx_checkout', 'nx_account', 'nx_design'],
  shared: (name, config) => (name === 'react' || name === 'react-dom' ? config : false),
};
export default config;
