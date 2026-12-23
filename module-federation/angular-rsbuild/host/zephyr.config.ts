// Keep the bundler's local entries in development. Zephyr resolves deployments at build time.
const dev =
  process.env['NODE_ENV'] === 'development' || process.env['npm_lifecycle_event'] === 'dev';

export default {
  remoteDependencies: dev
    ? {}
    : {
        angular_rsbuild_catalog: 'workspace:*',
        angular_rsbuild_product: 'workspace:*',
        angular_rsbuild_checkout: 'workspace:*',
        angular_rsbuild_account: 'workspace:*',
        angular_rsbuild_design: 'workspace:*',
      },
};
