// Keep the local Rsbuild servers in development. Resolve deployed versions for builds.
export default {
  remoteDependencies:
    process.env.NODE_ENV === 'development'
      ? {}
      : {
          router_catalog: 'tanstack-router-rsbuild-catalog@*',
          router_product: 'tanstack-router-rsbuild-product@*',
          router_checkout: 'tanstack-router-rsbuild-checkout@*',
          router_account: 'tanstack-router-rsbuild-account@*',
          router_design: 'tanstack-router-rsbuild-design-system@*',
        },
};
