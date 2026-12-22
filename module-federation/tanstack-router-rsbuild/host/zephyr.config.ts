// Keep the local Rsbuild servers in development. Resolve deployed versions for builds.
export default {
  remoteDependencies:
    process.env.NODE_ENV === 'development'
      ? {}
      : {
          catalog: 'tanstack-router-rsbuild-catalog@*',
          checkout: 'tanstack-router-rsbuild-checkout@*',
        },
};
