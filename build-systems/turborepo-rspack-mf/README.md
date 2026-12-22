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

The Zephyr Store uses React and Module Federation to load two independently deployed remotes.
The host keeps the cart in memory. The catalog sends selections to the host, and checkout displays the updated totals.

| Project            | Owner         | Responsibility                                         | Development URL                   |
| ------------------ | ------------- | ------------------------------------------------------ | --------------------------------- |
| `turbo_store_host` | Storefront    | Navigation, cart state and project inspector           | [Host](http://localhost:6655)     |
| `turbo_catalog`    | Merchandising | Campaign, filters, product details and recommendations | [Catalog](http://localhost:6656)  |
| `turbo_checkout`   | Commerce      | Quantities, discounts and demo orders                  | [Checkout](http://localhost:6657) |

## Run the store

Use Node.js 24 and pnpm 10.33.0. Run these commands in this directory.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

1. Open the [host](http://localhost:6655).
2. Select **Boundaries** to see which project owns each section.
3. Select a label to inspect the owner, running application URL and build command.
4. Preview the catalog styles. Check that checkout keeps its original styles.
5. Select a product and size. Add it to the cart.
6. Change the quantity. Place a demo order.

Style previews affect only the current page. Checkout does not collect payment.
You can also open either remote directly to test its controls.

## Build and deploy

The `turbo_store_host#build` task in `turbo.json` depends on the two remote build tasks.
Turborepo can run those tasks in parallel. The host builds once after both tasks finish.
Run `pnpm turbo run build --dry` to inspect the task graph.
The apps import the shared UI from `@repo/ui` in `packages/ui/`.
React Router stores the selected product in the URL. Reload a product link to reopen its details.

Use an authenticated Zephyr session or supply `ZE_CI_TOKEN` through your CI environment.
Run the full build before you deploy an individual remote.

```sh
pnpm build
```

Each build runs the Zephyr Rspack plugin. The build tasks skip the cache so that Zephyr receives every deployment.
The host declares both remotes in `zephyr:dependencies` in `apps/host/package.json`.
Zephyr resolves the deployed entries when it builds the host.

To deploy one change, run the command for the affected remote.

```sh
pnpm turbo run build --filter=turbo_catalog
pnpm turbo run build --filter=turbo_checkout
```

For example, change the filters in `apps/catalog/src/Catalog.tsx` and build only `turbo_catalog`.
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
Run `pnpm test` again. The tests check both remote entries, standalone pages, checkout failure, shopping and responsive layouts.
They also check for requests to local servers on a deployed page.
