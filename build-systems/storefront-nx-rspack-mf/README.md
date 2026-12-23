---
name: Nx + Rspack Module Federation Storefront
slug: build-systems/storefront-nx-rspack-mf
description: NEVER LOCALHOST storefront with independent product, catalog, checkout, account and design system remotes
framework: react
bundler: rspack
features: [module-federation, monorepo]
complexity: advanced
---

# NEVER LOCALHOST with Nx and Rspack

The storefront imports its views, catalog, styles and photos from [zephyr-examples-storefront](https://www.npmjs.com/package/zephyr-examples-storefront). The project runs on its own after you copy this directory. For the original starter, see [nx-rspack-mf](../nx-rspack-mf).

The Rspack host loads five independently deployed React remotes.
It keeps the cart and release settings in memory while you switch design versions.

For live links, use the Zephyr URLs that `pnpm build` prints for each app.

| Project | Owner | Responsibility | Local port |
| --- | --- | --- | --- |
| `nx_store_host` | Storefront | Navigation, layout, footer and shared state | [7400](http://localhost:7400) |
| `nx_catalog` | Merchandising | Hero, search, filters, product grid and campaign | [7401](http://localhost:7401) |
| `nx_product` | Product experience | Recommendations, product photos and options | [7402](http://localhost:7402) |
| `nx_checkout` | Commerce | Cart, discounts and demo orders | [7403](http://localhost:7403) |
| `nx_account` | Identity | Profile and release channels | [7404](http://localhost:7404) |
| `nx_design` | Design systems | Versioned buttons, cards and color tokens | [7405](http://localhost:7405) |

The channel controls simulate design changes in this tab. They do not change Zephyr tags, environments or deployments.

## Run the store

Use Node.js 24 and pnpm 10.33.0. Sign in to Zephyr or supply `ZE_CI_TOKEN` in CI.
Run these commands in this directory.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

1. Open the [host](http://localhost:7400).
2. Select **Boundaries** to see which project owns each section.
3. Select a label or **Inspect Config** to check project owners, module names, build commands and running URLs.
4. Open **Edge Hoodie**. Select a size and add it to the cart.
5. Select **See How Remotes Compose**. The inspector opens in **Split** mode.
6. Under **Account**, select **Manage channels**. Change the catalog to **Preview**.
7. Check that the catalog changes to v2.0 and checkout stays on v1.4.
8. Switch between **v1.4** and **v2.0**. Check that the cart keeps your selection.
9. Change the quantity. Place a demo order.

The store starts on v1.4. In Split mode, catalog and checkout use Production (v1.4).
Product uses Canary (v2.0). Account uses Preview (v2.0).
The design remote supplies both versions. If it fails, the host uses its built-in v1.4 components and tokens.

Channel changes affect only this page. Checkout does not collect payment.
Open any remote directly to test it in isolation.

## Check package boundaries

Run `pnpm boundaries` to check imports. Both `pnpm lint` and CI run this check.
Nx checks project tags with the ESLint rule `@nx/enforce-module-boundaries`.

The host and remotes can import shared packages. Shared packages cannot import apps.
The host loads `remote_catalog/Hero` through Module Federation.
Do not import `nx_catalog` or its source files from another app.
Build order does not grant access to app code.

## Build and deploy

Nx reads the host's five implicit dependencies from `apps/host/package.json`.
The `^build` rule in `nx.json` builds the remotes before the host.
Run `pnpm nx graph` to inspect the project graph.

Nx 24 removed its Module Federation wrapper. The projects use Rspack's federation plugin directly.
Use TypeScript 6 with Nx 24 and TypeScript ESLint 8.

Run `pnpm build` for the first deployment. The build runs up to two tasks at a time.
Each app uses `tools/rspack/index.ts` and declares its modules and port in its own `rspack.config.ts`.
Zephyr uses `zephyr:dependencies` in `apps/host/package.json` to resolve the deployed remotes.

To change the filters, edit `apps/catalog/src/Catalog.tsx`. Deploy only the catalog.

```sh
pnpm nx build nx_catalog --outputStyle=stream
```

Keep exposed module names and props compatible with the host.
Rebuild affected apps when you change shared contracts in `shared/`.

## Check the store

Stop the local servers first. Playwright starts them for local tests.

```sh
pnpm typecheck
pnpm lint
pnpm exec playwright install chromium
pnpm test
```

Set `STORE_URL` to a deployed host URL to run the same tests against Zephyr.
The tests cover desktop and mobile layouts, shopping, release changes and individual remote failures.
They also check for requests to local servers from the deployment.
