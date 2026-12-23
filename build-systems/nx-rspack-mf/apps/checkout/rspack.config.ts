import { configure, withZephyr } from '@store/rspack';

const config = configure(7403, {
  name: 'nx_checkout',
  exposes: {
    './Checkout': './src/Checkout.tsx',
  },
});

export default withZephyr()(config);
