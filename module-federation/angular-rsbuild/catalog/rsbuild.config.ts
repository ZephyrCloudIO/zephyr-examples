import { storefront } from '../storefront.config';

export default storefront(7361, {
  name: 'angular_rsbuild_catalog',
  exposes: {
    './Hero': './src/Hero.ts',
    './Catalog': './src/Catalog.ts',
    './Campaign': './src/Campaign.ts',
  },
});
