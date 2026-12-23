import { ProjectInspector, type Region } from 'zephyr-examples-storefront/react';

const projects = {
  host: {
    name: 'nx_store_host',
    owner: 'Storefront',
    scope: 'Navigation, layout, footer and shared cart state',
    modules: 'Host',
    url: async () => window.location.origin,
  },
  catalog: {
    name: 'nx_catalog',
    owner: 'Merchandising',
    scope: 'Hero, search, filters, product grid and campaign',
    modules: './Hero, ./Catalog, ./Campaign',
    url: async () => (await import('remote_catalog/Hero')).deployment,
  },
  product: {
    name: 'nx_product',
    owner: 'Product experience',
    scope: 'Recommendations, product photos and options',
    modules: './Recommendations, ./ProductDetail',
    url: async () => (await import('remote_product/Recommendations')).deployment,
  },
  checkout: {
    name: 'nx_checkout',
    owner: 'Commerce',
    scope: 'Cart, discounts and order confirmation',
    modules: './Checkout',
    url: async () => (await import('remote_checkout/Checkout')).deployment,
  },
  account: {
    name: 'nx_account',
    owner: 'Identity',
    scope: 'Profile and release channels',
    modules: './Account',
    url: async () => (await import('remote_account/Account')).deployment,
  },
  design: {
    name: 'nx_design',
    owner: 'Design systems',
    scope: 'Versioned buttons, cards and color tokens',
    modules: './v1, ./v2',
    url: async () => (await import('remote_design/v1')).deployment,
  },
};

export function Config({ first, close }: { first: Region | 'host'; close: () => void }) {
  return (
    <ProjectInspector
      projects={projects}
      first={first}
      close={close}
      description="Nx uses implicit project dependencies to build all five remotes before the host. Each remote can deploy independently."
      command={name => 'pnpm nx build ' + name}
    />
  );
}
