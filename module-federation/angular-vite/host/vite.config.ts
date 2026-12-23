import { storefront } from '../storefront.config.ts';
import { remotes } from './src/remotes.ts';

export default storefront(7370, {
  name: 'angular_vite_store_host',
  remotes,
});
