---
name: Vite+ and Module Federation
slug: build-systems/vite-plus
description: Use Vite+ to build and deploy five independent React remotes before their storefront host with Zephyr Cloud.
framework: react
bundler: vite
features: [module-federation, monorepo, typescript]
complexity: advanced
---

# NEVER LOCALHOST · Vite+ and Module Federation

> Use Vite+ to build and deploy five independent React remotes before their storefront host with Zephyr Cloud.

Open the [deployed storefront](https://zackary-chapple-34313-vite-plus-host-zephyr-examp-11f17ab35-ze.zephyrcloud.app/) or try a standalone remote.

[Catalog](https://zackary-chapple-34300-vite-plus-catalog-zephyr-ex-996156b09-ze.zephyrcloud.app/) · [Product](https://zackary-chapple-34301-vite-plus-product-zephyr-ex-9a9b43100-ze.zephyrcloud.app/) · [Checkout](https://zackary-chapple-34309-vite-plus-checkout-zephyr-e-e16b0644c-ze.zephyrcloud.app/) · [Account](https://zackary-chapple-34273-vite-plus-account-zephyr-ex-1386b1fce-ze.zephyrcloud.app/) · [Design system](https://zackary-chapple-34272-vite-plus-design-zephyr-exa-780c3deff-ze.zephyrcloud.app/)

## Quick Start

Use Node.js 24 and pnpm 10.33.0. The workspace includes the Vite+ CLI.

```sh
npx degit ZephyrCloudIO/zephyr-examples/build-systems/vite-plus my-store
cd my-store
pnpm install --frozen-lockfile
pnpm dev
```

Sign in to Zephyr if the plugin prompts you. Wait for all six Vite servers to start.
Open [Zephyr Store](http://127.0.0.1:7440).

## What's Inside

Vite+ runs the apps in parallel during development. Each app has its own Vite configuration, package name and Zephyr deployment.

| App             | Local port | Responsibility                                                |
| --------------- | ---------- | ------------------------------------------------------------- |
| `apps/host`     | 7440       | Navigation, layout, inspector, cart state and release choices |
| `apps/catalog`  | 7441       | Hero, product grid, search, filters, sorting and campaign     |
| `apps/product`  | 7442       | Product details, images, options and recommendations          |
| `apps/checkout` | 7443       | Quantities, discount, totals and demo checkout                |
| `apps/account`  | 7444       | Profile and release channels                                  |
| `apps/design`   | 7445       | Versioned buttons, cards and the v2.0 design tokens           |

The apps import TypeScript contracts, photos, product data and fallback styles from the local `@store/gear` package at build time.
The host loads the five remotes at runtime. Each remote also has a standalone page.
The [federation definitions](federation.ts) supply the module names and ports to the build, inspector and tests.

## Try the inspector

1. Select **See How Remotes Compose**. The inspector shows the region, bundler and design system version.
2. Select **Inspect Config** to see the host URL, module names and remote entries.
3. Select **Manage channels** under Account. Change the catalog from Production to Canary.
4. Switch between **v1.4**, **Split** and **v2.0**. The host keeps the cart and release choices.
5. Open **Edge Hoodie**. Choose a size and add it to the cart.
6. Change the quantity and complete checkout. The demo applies a 20% discount and clears the cart without taking payment.

The store starts on v1.4. In Split mode, Production uses v1.4. Canary and Preview use v2.0.
Catalog and checkout start on Production. Product starts on Canary. Account starts on Preview.
These choices affect only the current page. Both versions come from one design system remote.

To check isolation, stop one remote and reload the host. The other regions stay available.
If the design system fails, the host uses the built-in v1.4 components.

## Build and deploy

Use a Git repository with a remote and a commit. Run the following commands from the workspace root.

```sh
pnpm exec vp run --dry-run vite-plus-host#build
pnpm build
```

The first command shows the task order without deploying.
The [host build task](apps/host/vite.config.ts) depends on the five remote builds.
Vite+ runs up to two remote builds at a time. It waits for all five before building the host.
The tasks run without caching so the Zephyr Vite plugin deploys each app.
To deploy one remote independently, run a task such as `pnpm exec vp run vite_plus_product#build`.

The host declares the five apps in `zephyr:dependencies`. Zephyr supplies their URLs in `zephyr-manifest.json`.
During development, the host sets local entries for the current tab.

## Dependency choices

- Keep the `vite` alias aligned with the `@voidzero-dev/vite-plus-core` version that Vite+ installs. This lets the adapters share one engine.
- pnpm supplies the Rollup 4 peer dependency for `vite-plugin-zephyr`.
- Match the host's Module Federation runtime to the Vite adapter. The [registration hook](apps/host/src/entries.ts) applies the Zephyr URL to each lazy remote.

## Check the storefront

```sh
pnpm exec vp check
pnpm typecheck
pnpm exec playwright install chromium --only-shell
pnpm test
```

Playwright starts the local apps if necessary. To check a deployment, supply the host URL from the build output.

```sh
STORE_URL="<host URL>" pnpm test
```

Chromium checks desktop and mobile shopping, the inspector, release changes, cart retention, checkout, standalone pages and each remote failure.
Deployment tests read the host manifest and check for requests to local servers.

## Learn More

- [Vite+ workspace tasks and dependencies](https://viteplus.dev/guide/run)
- [Zephyr remote dependencies](https://docs.zephyr-cloud.io/features/remote-dependencies)
