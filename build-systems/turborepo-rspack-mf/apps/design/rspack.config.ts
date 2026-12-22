import { configure } from '../../rspack.shared.ts';

export default configure(7425, {
  name: 'turbo_design',
  exposes: {
    './v1': './src/v1.tsx',
    './v2': './src/v2.tsx',
  },
});
