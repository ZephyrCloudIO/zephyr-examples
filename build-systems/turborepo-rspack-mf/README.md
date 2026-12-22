---

name: Turborepo + Rspack Module Federation
slug: build-systems/turborepo-rspack-mf
description: Turborepo monorepo with Rspack and Module Federation, deployed with Zephyr Cloud
framework: react
bundler: rspack
features: [module-federation, monorepo]
complexity: advanced
---

# NEVER LOCALHOST with Turborepo and Rspack

The Rspack host loads five independently deployed React remotes.
It keeps the cart and release settings in memory while you switch design versions.

| Project            | Owner              | Responsibility                                   | Local port                    | Zephyr demo                                                                                         |
| ------------------ | ------------------ | ------------------------------------------------ | ----------------------------- | --------------------------------------------------------------------------------------------------- |
| `turbo_store_host` | Storefront         | Navigation, layout, footer and shared state      | [7420](http://localhost:7420) | [Host](https://zackary-chapple-34667-turbo-store-host-zephyr-exa-e81c46779-ze.zephyrcloud.app/)     |
| `turbo_catalog`    | Merchandising      | Hero, search, filters, product grid and campaign | [7421](http://localhost:7421) | [Catalog](https://zackary-chapple-34659-turbo-catalog-zephyr-exampl-1cf02895f-ze.zephyrcloud.app/)  |
| `turbo_product`    | Product experience | Recommendations, product photos and options      | [7422](http://localhost:7422) | [Product](https://zackary-chapple-34651-turbo-product-zephyr-exampl-cd224f590-ze.zephyrcloud.app/)  |
| `turbo_checkout`   | Commerce           | Cart, discounts and demo orders                  | [7423](http://localhost:7423) | [Checkout](https://zackary-chapple-34657-turbo-checkout-zephyr-examp-4fd75dbf1-ze.zephyrcloud.app/) |
| `turbo_account`    | Identity           | Profile and release channels                     | [7424](http://localhost:7424) | [Account](https://zackary-chapple-34665-turbo-account-zephyr-exampl-ce8c3e8ea-ze.zephyrcloud.app/)  |
| `turbo_design`     | Design systems     | Versioned buttons, cards and color tokens        | [7425](http://localhost:7425) | [Design](https://zackary-chapple-34652-turbo-design-zephyr-example-1e46470df-ze.zephyrcloud.app/)   |

## Run the store

Use Node.js 24 and pnpm 10.33.0. Sign in to Zephyr or supply `ZE_CI_TOKEN` in CI.
Run these commands in this directory.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

1. Open the [host](http://localhost:7420).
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

The `turbo_store_host#build` task in `turbo.json` depends on all five remote builds.
Run `pnpm turbo run build --dry` to inspect the task graph.
React Router 8 stores the selected product in the URL. Reload the page to reopen its details.

Run `pnpm build` for the first deployment. The build runs up to two tasks at a time.
Each app uses `rspack.shared.ts` and declares its modules and port in its own `rspack.config.ts`.
Zephyr uses `zephyr:dependencies` in `apps/host/package.json` to resolve the deployed remotes.

To change the filters, edit `apps/catalog/src/Catalog.tsx`. Deploy only the catalog.

```sh
pnpm turbo run build --filter=turbo_catalog
```

Keep exposed module names and props compatible with the host.
Rebuild affected apps when you change shared contracts in `packages/ui/`.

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
