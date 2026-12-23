// Keep the bundler's local entries in development. Zephyr resolves deployments at build time.
const dev = process.env.NODE_ENV === 'development' || process.env.npm_lifecycle_event === 'dev';

export default {
  remoteDependencies: dev
    ? {}
    : {
        rsbuild_emerald: 'nl-rsbuild-emerald@workspace:*',
        rsbuild_aurora: 'nl-rsbuild-aurora@workspace:*',
        rsbuild_catalog: 'nl-rsbuild-catalog@workspace:*',
        rsbuild_product: 'nl-rsbuild-product@workspace:*',
        rsbuild_checkout: 'nl-rsbuild-checkout@workspace:*',
        rsbuild_account: 'nl-rsbuild-account@workspace:*',
      },
};
