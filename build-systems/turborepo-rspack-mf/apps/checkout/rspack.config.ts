import { configure } from '../../rspack.shared.ts';

export default configure(7423, {
  name: 'turbo_checkout',
  exposes: {
    './Checkout': './src/Checkout.tsx',
  },
});
