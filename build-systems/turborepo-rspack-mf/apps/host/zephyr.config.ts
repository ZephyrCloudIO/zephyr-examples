// Keep the bundler's local entries in development. Zephyr resolves deployments at build time.
const dev = process.env.NODE_ENV === 'development' || process.env.npm_lifecycle_event === 'dev';

export const remotes = {
  remote_catalog: 'turbo_catalog@workspace:*',
  remote_product: 'turbo_product@workspace:*',
  remote_checkout: 'turbo_checkout@workspace:*',
  remote_account: 'turbo_account@workspace:*',
  remote_design: 'turbo_design@workspace:*',
};

export default { remoteDependencies: dev ? {} : remotes };
