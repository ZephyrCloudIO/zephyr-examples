import { configure } from '../../rspack.shared.ts';

export default configure(7404, {
  name: 'nx_account',
  exposes: {
    './Account': './src/Account.tsx',
  },
});
