import { configure } from '../../rspack.shared.ts';

export default configure(7420, {
  name: 'turbo_store_host',
  remotes: {
    turbo_catalog: 'turbo_catalog@http://localhost:7421/remoteEntry.js',
    turbo_product: 'turbo_product@http://localhost:7422/remoteEntry.js',
    turbo_checkout: 'turbo_checkout@http://localhost:7423/remoteEntry.js',
    turbo_account: 'turbo_account@http://localhost:7424/remoteEntry.js',
    turbo_design: 'turbo_design@http://localhost:7425/remoteEntry.js',
  },
});
