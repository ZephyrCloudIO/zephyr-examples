// Keep the local Rsbuild servers in development. Resolve deployed versions for builds.
export default {
  remoteDependencies:
    process.env.NODE_ENV === 'development'
      ? {}
      : {
          router_catalog: 'tanstack-store-rsbuild-catalog@*',
          router_product: 'tanstack-store-rsbuild-product@*',
          router_checkout: 'tanstack-store-rsbuild-checkout@*',
          router_account: 'tanstack-store-rsbuild-account@*',
          router_design: 'tanstack-store-rsbuild-design-system@*',
        },
};
