import { configure } from '@store/rspack';

export default configure(7403, {
  name: 'nx_checkout',
  exposes: {
    './Checkout': './src/Checkout.tsx',
  },
});
