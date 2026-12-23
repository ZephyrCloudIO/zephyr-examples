import { storefront } from '../storefront.config.ts';

export default storefront(7372, {
  name: 'angular_vite_product',
  exposes: {
    './Recommendations': './src/Recommendations.ts',
    './ProductDetail': './src/ProductDetail.ts',
  },
});
