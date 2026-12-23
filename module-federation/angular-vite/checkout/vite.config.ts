import { storefront } from '../storefront.config.ts';

export default storefront(7373, {
  name: 'angular_vite_checkout',
  exposes: {
    './Checkout': './src/Checkout.ts',
  },
});
