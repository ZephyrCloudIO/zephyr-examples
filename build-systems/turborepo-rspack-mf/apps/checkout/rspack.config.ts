import { configure } from '@repo/rspack';

export default configure(7423, {
  name: 'turbo_checkout',
  exposes: {
    './Checkout': './src/Checkout.tsx',
  },
});
