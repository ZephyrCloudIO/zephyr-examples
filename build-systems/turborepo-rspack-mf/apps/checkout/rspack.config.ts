import { configure, withZephyr } from '@repo/rspack';

const config = configure(7423, {
  name: 'turbo_checkout',
  exposes: {
    './Checkout': './src/Checkout.tsx',
  },
});

export default withZephyr()(config);
