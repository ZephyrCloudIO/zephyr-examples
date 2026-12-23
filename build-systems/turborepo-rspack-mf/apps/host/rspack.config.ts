import { configure, withZephyr } from '@repo/rspack';

function entry(name: string, port: number) {
  const base = process.env.NODE_ENV === 'development' ? `http://localhost:${port}` : `/${name}`;
  return `${name}@${base}/remoteEntry.js`;
}

const config = configure(7420, {
  name: 'turbo_store_host',
  remotes: {
    remote_catalog: entry('turbo_catalog', 7421),
    remote_product: entry('turbo_product', 7422),
    remote_checkout: entry('turbo_checkout', 7423),
    remote_account: entry('turbo_account', 7424),
    remote_design: entry('turbo_design', 7425),
  },
});

export default withZephyr()(config);
