import { storefront } from '../storefront.config';

export default storefront(7363, {
  name: 'angular_rsbuild_checkout',
  exposes: {
    './Checkout': './src/Checkout.ts',
  },
});
