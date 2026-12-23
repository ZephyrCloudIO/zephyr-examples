import { configure } from '@store/rspack';

export default configure(7404, {
  name: 'nx_account',
  exposes: {
    './Account': './src/Account.tsx',
  },
});
