import { configure } from '@store/rspack';

export default configure(7400, {
  name: 'nx_store_host',
  remotes: {
    remote_catalog: 'nx_catalog@http://localhost:7401/remoteEntry.js',
    remote_product: 'nx_product@http://localhost:7402/remoteEntry.js',
    remote_checkout: 'nx_checkout@http://localhost:7403/remoteEntry.js',
    remote_account: 'nx_account@http://localhost:7404/remoteEntry.js',
    remote_design: 'nx_design@http://localhost:7405/remoteEntry.js',
  },
});
