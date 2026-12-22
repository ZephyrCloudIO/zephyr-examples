import { storefront } from '../storefront.config.ts';

export default storefront(7371, {
  name: 'angular_vite_catalog',
  exposes: {
    './Hero': './src/Hero.ts',
    './Catalog': './src/Catalog.ts',
    './Campaign': './src/Campaign.ts',
  },
});
