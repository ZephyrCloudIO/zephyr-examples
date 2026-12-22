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

This Zephyr Store example loads each remote when you open its route. The host owns navigation and the cart.

## Quick start

Use Node.js 24 and pnpm 10.33.0. Run these commands in this directory. This example has its own workspace and lockfile.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open [the host](http://localhost:6330). Select **Boundaries** to see the current route and the module that renders it.

| Path | Module | What to try |
| --- | --- | --- |
| `/` | Host | Switch between the front and back views of the Edge Hoodie. |
| `/products` | `catalog/ProductList` | Search by name or SKU. Filter by category and sort by price. |
| `/products/edge-hoodie` | `catalog/ProductDetail` | Select a size. Add the hoodie to your cart. |
| `/checkout` | `checkout/Checkout` | Change quantities. Review and confirm a demo order. No payment occurs. |

Use Back and Forward to revisit the filtered list and product. Reload checkout to verify that the cart survives a refresh in the same tab.

## How the routes work

- `host/src/router.tsx` uses `lazyRouteComponent` for the list and React `lazy` for components with props. The home page needs neither remote.
- `shared/router.tsx` registers the route tree with TanStack Router. It validates search parameters and passes the typed `productId` to the detail component.
- The host and catalog share one instance of TanStack Router. The catalog uses the active router for links, search parameters and history.
- `shared/cart.ts` stores SKUs, options and quantities in session storage. Checkout receives cart lines and callbacks through typed props.
- Unknown products show a link to the catalog. If a remote fails, **Try again** reloads the current URL.

The [catalog preview](http://localhost:6331/#/products) uses hash history and local components. The [checkout preview](http://localhost:6332) has a button to add a sample item. Each preview runs without the host.

## Deploy and test

Sign in to Zephyr Cloud. Keep the Zephyr plugin active in all three apps.

```bash
pnpm build
```

The build checks TypeScript and deploys the catalog and checkout before the host. For production builds, `host/zephyr.config.ts` maps both remotes to their Zephyr apps. The host manifest lists the resolved entries.

Install Chromium once. Run the tests locally or set `STORE_URL` to the deployed host URL.

```bash
pnpm exec playwright install chromium
pnpm test
STORE_URL=https://your-host.zephyrcloud.app pnpm test
```

The tests check desktop and mobile layouts, remote loading, deep links, browser history, cart updates, checkout and recovery after a remote failure.
