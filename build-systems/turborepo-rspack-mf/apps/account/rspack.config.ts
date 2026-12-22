import { configure } from '../../rspack.shared.ts';

export default configure(7424, {
  name: 'turbo_account',
  exposes: {
    './Account': './src/Account.tsx',
  },
});
