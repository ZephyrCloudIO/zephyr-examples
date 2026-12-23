import { configure, withZephyr } from '@repo/rspack';

const config = configure(7424, {
  name: 'turbo_account',
  exposes: {
    './Account': './src/Account.tsx',
  },
});

export default withZephyr()(config);
