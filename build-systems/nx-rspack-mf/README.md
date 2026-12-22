---
name: Nx + Rspack Module Federation
slug: build-systems/nx-rspack-mf
description: Nx monorepo with Rspack and Module Federation, deployed with Zephyr Cloud
framework: react
bundler: rspack
features: [module-federation, monorepo]
complexity: advanced
---

# NEVER LOCALHOST with Nx and Rspack

The Rspack host loads five independently deployed React remotes through Module Federation.
The host keeps cart and release state in memory. You can change a remote without replacing the other projects.

| Project | Owner | Responsibility | Development URL |
| --- | --- | --- | --- |
| `nx_store_host` | Storefront | Navigation, layout, footer and shared state | [Host](http://localhost:7400) |
| `nx_catalog` | Merchandising | Hero, search, filters, product grid and campaign | [Catalog](http://localhost:7401) |
| `nx_product` | Product experience | Recommendations, product photos and options | [Product](http://localhost:7402) |
| `nx_checkout` | Commerce | Cart, discounts and demo orders | [Checkout](http://localhost:7403) |
| `nx_account` | Identity | Profile and release channels | [Account](http://localhost:7404) |
| `nx_design` | Design systems | Versioned buttons, cards and color tokens | [Design](http://localhost:7405) |

## Run the store

Use Node.js 24 and pnpm 10.33.0. Run these commands in this directory.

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

## Build and deploy

The host declares all five remotes as implicit dependencies in `apps/host/project.json`.
The `^build` rule in `nx.json` makes Nx build these projects before the host.
Run `pnpm nx graph` to inspect the project graph.
The apps import shared contracts, data and fallback components from the `@store/ui` workspace library in `shared/`.

Use an authenticated Zephyr session or supply `ZE_CI_TOKEN` through your CI environment.
Run the full build before you deploy an individual remote.

```sh
pnpm build
```

Each build runs the Zephyr Rspack plugin. The build tasks skip the cache so that Zephyr receives every deployment.
The host declares all five remotes in `zephyr:dependencies` in `apps/host/package.json`.
Zephyr resolves the deployed entries when it builds the host.

To deploy one change, run the command for the affected remote.

```sh
pnpm nx build nx_catalog
pnpm nx build nx_product
pnpm nx build nx_checkout
pnpm nx build nx_account
pnpm nx build nx_design
```

For example, change the filters in `apps/catalog/src/Catalog.tsx` and build only `nx_catalog`.
Keep the exposed module names and props compatible with the host.
Rebuild all consumers when you change shared contracts.

## Check the store

Stop the development servers before the local browser tests. Playwright starts them automatically.

```sh
pnpm typecheck
pnpm lint
pnpm exec playwright install chromium
pnpm test
```

To test a deployment, set `STORE_URL` to the HTTPS host URL from the build log.
Run `pnpm test` again. Playwright checks all five entries and standalone pages in desktop and mobile Chromium.
The tests cover the inspector, version switches, release channels, shopping and individual remote failures.
They also check for requests to local servers on a deployed page.
