import { storefront } from '../storefront.config';

export default storefront(7362, {
  name: 'angular_rsbuild_product',
  exposes: {
    './Recommendations': './src/Recommendations.ts',
    './ProductDetail': './src/ProductDetail.ts',
  },
});
