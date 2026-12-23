---
name: TanStack Router + Rsbuild Module Federation
slug: module-federation/tanstack-router-rsbuild
description: Type-safe TanStack Router host lazy-loading federated route components with Rsbuild, deployed with Zephyr Cloud
framework: tanstack
bundler: rsbuild
features: [module-federation, typescript]
complexity: intermediate
---

# NEVER LOCALHOST · TanStack Router and Rsbuild

[The router](shared/router.tsx) tracks filters and product selection in the URL.
Select a product on the home page. Back closes the dialog and Forward opens it again.
On `/products`, search by SKU or change the sort order. Reload to check the saved filters.

Open [Edge Hoodie](http://localhost:7280/products/edge-hoodie) directly for the full product page.
Select a size and add it to the cart to open `/checkout`.
The host preloads lazy route components on link intent. Select **Retry** after a remote recovers. The router keeps the current page and cart.
The standalone catalog instantiates the same route tree with hash history and package views. It imports no other app's source.
[The host config](host/zephyr.config.ts) selects workspace deployments for builds and local servers for development.

## Run the store

Use Node.js 24 and pnpm 10. Sign in to Zephyr when prompted.
The [storefront package](https://www.npmjs.com/package/zephyr-examples-storefront) supplies the views, catalog, styles and photos.
[The host](host/src/App.tsx) keeps the TanStack Router links and route loaders. The shared hero accepts the shop link.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the host](http://localhost:7280) after all apps start.

| App | Local port | Responsibility |
| --- | --- | --- |
| Host | [7280](http://localhost:7280) | TanStack Router, shared state, navigation, footer and inspector |
| Catalog | [7281](http://localhost:7281) | Hero, search, filters, sorting, product grid and campaign |
| Product | [7282](http://localhost:7282) | Recommendations, product photos and options |
| Checkout | [7283](http://localhost:7283) | Quantities, discount, totals and demo order |
| Account | [7284](http://localhost:7284) | Profile and release channels |
| Design system | [7285](http://localhost:7285) | Versioned cards, buttons and color tokens |

Select **Boundaries** to see which app owns each region. **Inspect Config** shows the remote entries.
The design remote exposes two themes in one deployment. The host includes the v1.4 fallback.
Use **DS** to compare v1.4 and v2.0. In **Split**, change a region under **Account → Manage channels**.
These settings affect only the current tab. They do not change Zephyr tags or deployments.

## Test and deploy

Stop the development servers before testing. Playwright starts them automatically.

```sh
pnpm exec playwright install chromium
pnpm test
```

Set `STORE_URL` to the deployed host URL to test a deployment.
Stop the development servers before you deploy. Run `pnpm build` in a Git repository with a remote.
The build deploys the remotes before the host. Use the URLs in the build log.
To deploy a single remote, run `pnpm -C product build`.
