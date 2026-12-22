import { configure } from '../../rspack.shared.ts';

export default configure(7422, {
  name: 'turbo_product',
  exposes: {
    './Recommendations': './src/Recommendations.tsx',
    './ProductDetail': './src/ProductDetail.tsx',
  },
});
