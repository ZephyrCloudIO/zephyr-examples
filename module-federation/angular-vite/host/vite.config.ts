import { storefront } from '../storefront.config.ts';

import { entries } from './src/entries.ts';

export default storefront(7370, {
  name: 'angular_vite_store_host',
  remotes: Object.fromEntries(
    entries(process.env['NODE_ENV'] === 'development').map(remote => [remote.name, remote]),
  ),
});
