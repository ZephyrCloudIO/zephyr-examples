import { storefront } from '../storefront.config';

export default storefront(7365, {
  name: 'angular_rsbuild_design',
  exposes: {
    './v1': './src/v1.ts',
    './v2': './src/v2.ts',
  },
});
