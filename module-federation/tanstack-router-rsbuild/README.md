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

[Open the deployed storefront](https://zackary-chapple-34372-tanstack-store-rsbuild-host-dabc58bd6-ze.zephyrcloud.app/) or start the example locally.

## Run the storefront

Use Node.js 24 and pnpm 10.33.0. Run these commands in this directory. The example has its own workspace, lockfile and images.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open [the storefront](http://localhost:7280). To run one remote, use its directory name. For example, run `pnpm -C catalog dev`.

| App | Local port | Zephyr deployment | Responsibility |
| --- | --- | --- | --- |
| Host | [7280](http://localhost:7280) | [Storefront](https://zackary-chapple-34372-tanstack-store-rsbuild-host-dabc58bd6-ze.zephyrcloud.app/) | TanStack Router, shared state, navigation, footer and inspector |
| Catalog | [7281](http://localhost:7281) | [Catalog](https://zackary-chapple-34331-tanstack-store-rsbuild-cata-61778a9e1-ze.zephyrcloud.app/) | Hero, search, filters, sorting, product grid and campaign |
| Product | [7282](http://localhost:7282) | [Product](https://zackary-chapple-34367-tanstack-store-rsbuild-prod-bdc6b5bfb-ze.zephyrcloud.app/) | Recommendations, product photos and options |
| Checkout | [7283](http://localhost:7283) | [Checkout](https://zackary-chapple-34341-tanstack-store-rsbuild-chec-d44e7e3e7-ze.zephyrcloud.app/) | Quantities, discount, totals and demo order |
| Account | [7284](http://localhost:7284) | [Account](https://zackary-chapple-34325-tanstack-store-rsbuild-acco-04bd703a7-ze.zephyrcloud.app/) | Profile and release channels |
| Design system | [7285](http://localhost:7285) | [Design system](https://zackary-chapple-34350-tanstack-store-rsbuild-desi-cf9ee7788-ze.zephyrcloud.app/) | Versioned cards, buttons and color tokens |

## Inspect the remotes

1. Select **Boundaries** to see which app renders each region.
2. Select **Inspect Config** to see the current route, module names and URLs from the host federation manifest.
3. Select **See How Remotes Compose** to enable the inspector and **Split** mode.
4. Under **Account**, select **Manage channels**. Change a channel and check its version tag.

The default **v1.4** and **v2.0** settings apply one design to all regions. **Split** starts the catalog and checkout on Production (v1.4). Product starts on Canary and Account starts on Preview (both v2.0). Channel changes simulate releases in this tab. They do not deploy code or reset the cart.

## Try the routes

- On `/`, select a product. Its dialog has a product URL. Back closes the dialog and Forward opens it again.
- Select **Shop the Drop** to open `/products`. Search by name or SKU, select a category and sort by price. The URL stores the filters.
- Open [a direct product link](https://zackary-chapple-34372-tanstack-store-rsbuild-host-dabc58bd6-ze.zephyrcloud.app/products/edge-hoodie) for the full page. Select a size and add the item to open `/checkout`.
- Reload checkout. The cart keeps SKUs, options and quantities in session storage. It starts with two hoodies and a mug. Confirm a demo order to clear it. No payment occurs.

The host connects lazy federated imports in `host/src/bootstrap.tsx` and `host/src/App.tsx` to the typed routes in `shared/router.tsx`. A direct visit loads the active region and the design system. The landing page loads all five remotes. The host and catalog share TanStack Router so both use the same search parameters and history. The standalone catalog uses hash history and local components.

Each region has its own loading and error states. If the design system fails, the host keeps the built-in v1.4 components. Use **Reload page** to retry a failed region.

## Deploy and test

Sign in to Zephyr Cloud. Run `pnpm build` to check types, deploy the five remotes in sequence and deploy the host last. To deploy one app, run its build from this workspace. For example, use `pnpm -C product build`. Rebuild the host to resolve updated remotes through `host/zephyr.config.ts`.

Each remote declares its own port, name and exports in `rsbuild.config.ts`. The helper in `shared/remoteConfig.ts` configures React, Module Federation and Zephyr.

Keep `dev.lazyCompilation` off so the inspector can read module names and standalone apps can start on the first visit. The browser still loads routes on demand.

Run `pnpm typecheck` to check all six apps, shared code and tests with one TypeScript configuration. Install Chromium once. Run the tests locally or set `STORE_URL` to the deployed host URL.

```bash
pnpm exec playwright install chromium
pnpm test
STORE_URL=https://zackary-chapple-34372-tanstack-store-rsbuild-host-dabc58bd6-ze.zephyrcloud.app/ pnpm test
```

The desktop and mobile tests compare host imports with each remote’s exports. They check the inspector, release channels, navigation, cart, checkout and standalone previews. They also block each remote separately to check how the store handles failures.
