import type { ModuleFederationConfig } from '@nx/module-federation';

const config: ModuleFederationConfig = {
  name: 'nx_design',
  exposes: {
    './v1': './src/v1.tsx',
    './v2': './src/v2.tsx',
  },
  shared: (name, config) => (name === 'react' || name === 'react-dom' ? config : false),
};
export default config;
