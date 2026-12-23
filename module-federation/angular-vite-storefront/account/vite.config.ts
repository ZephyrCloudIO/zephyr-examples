import { storefront } from '../storefront.config.ts';

export default storefront(7374, {
  name: 'angular_vite_account',
  exposes: {
    './Account': './src/Account.ts',
  },
});
