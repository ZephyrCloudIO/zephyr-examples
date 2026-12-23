import { configure, withZephyr } from '@store/rspack';

const config = configure(7401, {
  name: 'nx_catalog',
  exposes: {
    './Hero': './src/Hero.tsx',
    './Catalog': './src/Catalog.tsx',
    './Campaign': './src/Campaign.tsx',
  },
});

export default withZephyr()(config);
