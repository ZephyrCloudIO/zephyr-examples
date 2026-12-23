// Keep the bundler's local entries in development. Zephyr resolves deployments at build time.
const dev = process.env.NODE_ENV === 'development' || process.env.npm_lifecycle_event === 'dev';

module.exports = {
  remoteDependencies: dev
    ? {}
    : {
        webpack_store_catalog: 'workspace:*',
        webpack_store_product: 'workspace:*',
        webpack_store_checkout: 'workspace:*',
        webpack_store_account: 'workspace:*',
        webpack_store_design: 'workspace:*',
      },
};
