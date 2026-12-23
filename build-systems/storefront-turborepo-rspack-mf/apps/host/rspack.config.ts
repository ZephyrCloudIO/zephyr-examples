import { configure } from '@repo/rspack';

export default configure(7420, {
  name: 'turbo_store_host',
  remotes: {
    remote_catalog: 'turbo_catalog@http://localhost:7421/remoteEntry.js',
    remote_product: 'turbo_product@http://localhost:7422/remoteEntry.js',
    remote_checkout: 'turbo_checkout@http://localhost:7423/remoteEntry.js',
    remote_account: 'turbo_account@http://localhost:7424/remoteEntry.js',
    remote_design: 'turbo_design@http://localhost:7425/remoteEntry.js',
  },
});
