import { configure } from '../../rspack.shared.ts';

export default configure(7421, {
  name: 'turbo_catalog',
  exposes: {
    './Hero': './src/Hero.tsx',
    './Catalog': './src/Catalog.tsx',
    './Campaign': './src/Campaign.tsx',
  },
});
