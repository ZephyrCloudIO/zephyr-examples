import { configure, withZephyr } from '@repo/rspack';

const config = configure(7422, {
  name: 'turbo_product',
  exposes: {
    './Recommendations': './src/Recommendations.tsx',
    './ProductDetail': './src/ProductDetail.tsx',
  },
});

export default withZephyr()(config);
