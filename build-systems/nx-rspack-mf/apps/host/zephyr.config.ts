// Keep the bundler's local entries in development. Zephyr resolves deployments at build time.
const dev = process.env.NODE_ENV === 'development' || process.env.npm_lifecycle_event === 'dev';

export const remotes = {
  remote_catalog: 'nx_catalog@workspace:*',
  remote_product: 'nx_product@workspace:*',
  remote_checkout: 'nx_checkout@workspace:*',
  remote_account: 'nx_account@workspace:*',
  remote_design: 'nx_design@workspace:*',
};

export default { remoteDependencies: dev ? {} : remotes };
