import { configure } from '@store/rspack';

export default configure(7402, {
  name: 'nx_product',
  exposes: {
    './Recommendations': './src/Recommendations.tsx',
    './ProductDetail': './src/ProductDetail.tsx',
  },
});
