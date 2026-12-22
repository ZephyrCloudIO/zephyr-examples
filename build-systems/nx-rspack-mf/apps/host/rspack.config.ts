import { configure } from '../../rspack.shared.ts';

export default configure(7400, {
  name: 'nx_store_host',
  remotes: {
    nx_catalog: 'nx_catalog@http://localhost:7401/remoteEntry.js',
    nx_product: 'nx_product@http://localhost:7402/remoteEntry.js',
    nx_checkout: 'nx_checkout@http://localhost:7403/remoteEntry.js',
    nx_account: 'nx_account@http://localhost:7404/remoteEntry.js',
    nx_design: 'nx_design@http://localhost:7405/remoteEntry.js',
  },
});
