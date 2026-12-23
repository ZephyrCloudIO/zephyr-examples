import { storefront } from '../storefront.config.ts';

export default storefront(7375, {
  name: 'angular_vite_design',
  exposes: {
    './v1': './src/v1.ts',
    './v2': './src/v2.ts',
  },
});
