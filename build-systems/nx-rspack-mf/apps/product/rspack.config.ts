import { configure } from '../../rspack.shared.ts';

export default configure(7402, {
  name: 'nx_product',
  exposes: {
    './Recommendations': './src/Recommendations.tsx',
    './ProductDetail': './src/ProductDetail.tsx',
  },
});
