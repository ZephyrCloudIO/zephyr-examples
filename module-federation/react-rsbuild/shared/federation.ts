// Each key is the container name used by Module Federation and Zephyr.
export const remotes = {
  rsbuild_emerald: {
    port: 7201,
    label: 'Design system · Obsidian Emerald v1.4',
    modules: ['design'],
  },
  rsbuild_aurora: {
    port: 7202,
    label: 'Design system · Aurora Precision v2.0',
    modules: ['design'],
  },
  rsbuild_catalog: { port: 7203, label: 'Catalog', modules: ['Hero', 'Catalog', 'Campaign'] },
  rsbuild_product: { port: 7204, label: 'Product', modules: ['ProductDetail', 'Recommendations'] },
  rsbuild_checkout: { port: 7205, label: 'Checkout', modules: ['Checkout'] },
  rsbuild_account: { port: 7206, label: 'Account', modules: ['Account'] },
};
export const shared = { react: { singleton: true }, 'react-dom': { singleton: true } };
export const host = 'rsbuild_store';
export const localEntries = Object.fromEntries(
  Object.entries(remotes).map(([name, { port }]) => [
    name,
    `http://localhost:${port}/mf-manifest.json`,
  ])
);
