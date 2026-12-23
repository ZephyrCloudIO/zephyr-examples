// Keep the bundler's local entries in development. Zephyr resolves deployments at build time.
const dev = process.env.NODE_ENV === "development" || process.env.npm_lifecycle_event === "dev";

export default {
  remoteDependencies: dev
    ? {}
    : {
        vite_plus_catalog: "workspace:*",
        vite_plus_product: "workspace:*",
        vite_plus_checkout: "workspace:*",
        vite_plus_account: "workspace:*",
        vite_plus_design: "workspace:*",
      },
};
