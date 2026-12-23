import { configure, withZephyr } from '@store/rspack';

const config = configure(7402, {
  name: 'nx_product',
  exposes: {
    './Recommendations': './src/Recommendations.tsx',
    './ProductDetail': './src/ProductDetail.tsx',
  },
});

export default withZephyr()(config);
