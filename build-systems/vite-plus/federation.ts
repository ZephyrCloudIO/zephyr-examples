// The build, inspector and browser tests use the same application and module names.
export const host = { name: "vite-plus-host", port: 7440 };
export const remotes = {
  catalog: { name: "vite_plus_catalog", port: 7441, modules: ["Hero", "Catalog", "Campaign"] },
  product: { name: "vite_plus_product", port: 7442, modules: ["ProductDetail", "Recommendations"] },
  checkout: { name: "vite_plus_checkout", port: 7443, modules: ["Checkout"] },
  account: { name: "vite_plus_account", port: 7444, modules: ["Account"] },
  design: { name: "vite_plus_design", port: 7445, modules: ["v1", "v2"] },
} as const;

export const shared = { react: { singleton: true }, "react-dom": { singleton: true } };
export const origin = (port: number) => "http://127.0.0.1:" + port;
export const localEntry = (port: number) => origin(port) + "/remoteEntry.js";

export function entries(dev: boolean) {
  return Object.values(remotes).map(({ name, port }) => ({
    name,
    type: "module" as const,
    entry: dev ? localEntry(port) : `/${name}/remoteEntry.js`,
  }));
}
