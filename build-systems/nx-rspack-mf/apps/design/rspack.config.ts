import { configure } from '../../rspack.shared.ts';

export default configure(7405, {
  name: 'nx_design',
  exposes: {
    './v1': './src/v1.tsx',
    './v2': './src/v2.tsx',
  },
});
