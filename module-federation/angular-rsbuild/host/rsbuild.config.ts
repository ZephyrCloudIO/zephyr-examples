import { storefront } from '../storefront.config';
import { remotes } from './src/entries';

export default storefront(7360, {
  name: 'angular_rsbuild_store_host',
  remotes: Object.fromEntries(
    Object.entries(remotes).map(([name, entry]) => [name, name + '@' + entry]),
  ),
});
