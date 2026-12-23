// Keep the bundler's local entries in development. Zephyr resolves deployments at build time.
const dev =
  process.env['NODE_ENV'] === 'development' || process.env['npm_lifecycle_event'] === 'dev';

export default {
  remoteDependencies: dev
    ? {}
    : {
        angular_vite_catalog: 'workspace:*',
        angular_vite_product: 'workspace:*',
        angular_vite_checkout: 'workspace:*',
        angular_vite_account: 'workspace:*',
        angular_vite_design: 'workspace:*',
      },
};
