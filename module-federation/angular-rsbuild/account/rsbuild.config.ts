import { storefront } from '../storefront.config';

export default storefront(7364, {
  name: 'angular_rsbuild_account',
  exposes: {
    './Account': './src/Account.ts',
  },
});
