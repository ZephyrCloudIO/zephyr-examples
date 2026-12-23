import { configure, withZephyr } from '@store/rspack';

const config = configure(7405, {
  name: 'nx_design',
  exposes: {
    './v1': './src/v1.tsx',
    './v2': './src/v2.tsx',
  },
});

export default withZephyr()(config);
