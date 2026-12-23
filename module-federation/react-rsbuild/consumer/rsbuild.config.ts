import { withZephyr } from 'zephyr-rsbuild-plugin';
import { host, localEntries } from '../shared/federation';
import { storefront } from '../shared/rsbuild';

export default storefront(withZephyr(), 'NEVER LOCALHOST · Zephyr Store', 7200, {
  name: host,
  shareStrategy: 'loaded-first',
  remotes: Object.fromEntries(
    Object.entries(localEntries).map(([name, url]) => [
      name,
      `${name}@${process.env.NODE_ENV === 'development' ? url : `/${name}/mf-manifest.json`}`,
    ])
  ),
});
