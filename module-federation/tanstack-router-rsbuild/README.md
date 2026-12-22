---
name: TanStack Router + Rsbuild Module Federation
slug: module-federation/tanstack-router-rsbuild
description: Type-safe TanStack Router host lazy-loading federated route components with Rsbuild, deployed with Zephyr Cloud
framework: tanstack
bundler: rsbuild
features: [module-federation, typescript]
complexity: intermediate
---

# NEVER LOCALHOST with TanStack Router and Rsbuild

The Zephyr Store landing page combines five independently deployed remotes. The host owns navigation, layout, the cart and release settings.

## Run the storefront

Use Node.js 24 and pnpm 10.33.0. Run these commands in this directory. The example has its own workspace, lockfile and images.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open [the storefront](http://localhost:7280). Each remote also has a standalone preview.

| App | Port | Responsibility |
| --- | --- | --- |
| [Host](http://localhost:7280) | 7280 | TanStack Router, shared state, navigation, footer and inspector |
| [Catalog](http://localhost:7281) | 7281 | Hero, search, filters, sorting, product grid and campaign |
| [Product](http://localhost:7282) | 7282 | Recommendations, product photos and options |
| [Checkout](http://localhost:7283) | 7283 | Quantities, discount, totals and demo order |
| [Account](http://localhost:7284) | 7284 | Profile and release channels |
| [Design system](http://localhost:7285) | 7285 | Versioned cards, buttons and color tokens |

## Inspect the remotes

1. Select **Boundaries** to see which app renders each region.
2. Select **Inspect Config** to see the current route, module names and URLs from the host federation manifest.
3. Select **See How Remotes Compose** to enable the inspector and **Split** mode.
4. Under **Account**, select **Manage channels**. Change a channel and check its version tag.

The default **v1.4** and **v2.0** settings apply one design to all regions. **Split** starts the catalog and checkout on Production (v1.4). Product starts on Canary and Account starts on Preview (both v2.0). Channel changes simulate releases in this tab. They do not deploy code or reset the cart.

## Try the routes

- On `/`, select a product. Its dialog has a product URL. Back closes the dialog and Forward opens it again.
- Select **Shop the Drop** to open `/products`. Search by name or SKU, select a category and sort by price. The URL stores the filters.
- Open [a direct product link](http://localhost:7280/products/edge-hoodie) for the full page. Select a size and add the item to open `/checkout`.
- Reload checkout. The cart keeps SKUs, options and quantities in session storage. It starts with two hoodies and a mug. Confirm a demo order to clear it. No payment occurs.

The host passes lazy federated imports to the typed route tree in `shared/router.tsx`. A direct visit loads the active region and the design system. The landing page loads all five remotes. The host and catalog share TanStack Router so both use the same search parameters and history. The standalone catalog uses hash history and local components.

Each region has its own loading and error states. If the design system fails, the host keeps the built-in v1.4 components. Use **Reload page** to retry a failed region.

## Deploy and test

Sign in to Zephyr Cloud. The build checks TypeScript and deploys all five remotes before the host. For production builds, `host/zephyr.config.ts` maps the federation names to the Zephyr apps. The `tanstack-store-rsbuild-*` names keep older router deployments with different exports out of this store.

```bash
pnpm build
```

Install Chromium once. Run the tests locally or set `STORE_URL` to the deployed host URL.

```bash
pnpm exec playwright install chromium
pnpm test
STORE_URL=https://your-host.zephyrcloud.app pnpm test
```

The desktop and mobile tests check the inspector, design versions, release channels, navigation, cart, checkout and standalone previews. They also block each remote separately to check how the store handles failures.
