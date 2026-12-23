import { configure, withZephyr } from '@store/rspack';

const config = configure(7404, {
  name: 'nx_account',
  exposes: {
    './Account': './src/Account.tsx',
  },
});

export default withZephyr()(config);
