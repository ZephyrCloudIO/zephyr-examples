import { configure, withZephyr } from '@repo/rspack';

const config = configure(7421, {
  name: 'turbo_catalog',
  exposes: {
    './Hero': './src/Hero.tsx',
    './Catalog': './src/Catalog.tsx',
    './Campaign': './src/Campaign.tsx',
  },
});

export default withZephyr()(config);
