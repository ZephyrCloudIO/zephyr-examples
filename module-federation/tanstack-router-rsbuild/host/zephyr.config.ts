// Keep the local Rsbuild servers in development. Resolve deployed versions for builds.
export default {
  remoteDependencies:
    process.env.NODE_ENV === 'development'
      ? {}
      : {
          router_catalog: 'tanstack-store-rsbuild-catalog@workspace:*',
          router_product: 'tanstack-store-rsbuild-product@workspace:*',
          router_checkout: 'tanstack-store-rsbuild-checkout@workspace:*',
          router_account: 'tanstack-store-rsbuild-account@workspace:*',
          router_design: 'tanstack-store-rsbuild-design-system@workspace:*',
        },
};
