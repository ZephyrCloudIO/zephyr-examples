import { configure, withZephyr } from '@store/rspack';

function entry(name: string, port: number) {
  const base = process.env.NODE_ENV === 'development' ? `http://localhost:${port}` : `/${name}`;
  return `${name}@${base}/remoteEntry.js`;
}

const config = configure(7400, {
  name: 'nx_store_host',
  remotes: {
    remote_catalog: entry('nx_catalog', 7401),
    remote_product: entry('nx_product', 7402),
    remote_checkout: entry('nx_checkout', 7403),
    remote_account: entry('nx_account', 7404),
    remote_design: entry('nx_design', 7405),
  },
});

export default withZephyr()(config);
