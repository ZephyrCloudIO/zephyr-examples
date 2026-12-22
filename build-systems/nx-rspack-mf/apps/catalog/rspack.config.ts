import { configure } from '../../rspack.shared.ts';

export default configure(7401, {
  name: 'nx_catalog',
  exposes: {
    './Hero': './src/Hero.tsx',
    './Catalog': './src/Catalog.tsx',
    './Campaign': './src/Campaign.tsx',
  },
});
