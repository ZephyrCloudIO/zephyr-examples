// The compilers, federation loaders and inspector use the same container names and exposes.
export const remotes = {
  catalog: { name: 'ssr_catalog', port: 7241, modules: ['Hero', 'Catalog', 'Campaign'] },
  product: {
    name: 'ssr_product',
    port: 7242,
    modules: ['ProductCard', 'ProductDetail', 'Recommendations'],
  },
  checkout: { name: 'ssr_checkout', port: 7243, modules: ['Checkout'] },
  account: { name: 'ssr_account', port: 7244, modules: ['Account'] },
  design: { name: 'ssr_design', port: 7245, modules: ['v1', 'v2'] },
} as const;

export type RemoteName = keyof typeof remotes;
export const names = Object.keys(remotes) as RemoteName[];

export type FixedName = Exclude<RemoteName, 'product'>;
export const fixedNames = names.filter((name): name is FixedName => name !== 'product');
export type Origins = Record<FixedName, string>;

export function fixedOrigins(builds: Record<FixedName, { url: string }>): Origins {
  return Object.fromEntries(fixedNames.map(key => [key, builds[key].url])) as Origins;
}
