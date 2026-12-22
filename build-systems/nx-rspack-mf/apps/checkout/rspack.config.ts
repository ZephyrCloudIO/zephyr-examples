import { configure } from '../../rspack.shared.ts';

export default configure(7403, {
  name: 'nx_checkout',
  exposes: {
    './Checkout': './src/Checkout.tsx',
  },
});
