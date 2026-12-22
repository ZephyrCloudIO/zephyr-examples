---
name: Vite+ and Module Federation
slug: build-systems/vite-plus
description: Build a React storefront with Vite+ and deploy its catalog before the host with Zephyr Cloud.
framework: react
bundler: vite
features: [module-federation, monorepo, typescript]
complexity: advanced
---

# Vite+ and Module Federation

> Build a React storefront with Vite+ and deploy its catalog before the host with Zephyr Cloud.

## Tech Stack

- Vite+ runs workspace tasks and builds both React apps with Vite.
- pnpm links the shared TypeScript package.
- The Zephyr Vite plugin configures Module Federation and deploys each app.

## Quick Start

Use Node.js 24 and pnpm 10.33.0. The workspace includes the Vite+ CLI.

```sh
npx degit ZephyrCloudIO/zephyr-examples/build-systems/vite-plus my-store
cd my-store
pnpm install --frozen-lockfile
pnpm dev
```

Open the [store](http://127.0.0.1:6771) or the [standalone catalog](http://127.0.0.1:6772).
Select **Explore Vite+** in the store. Select **Show boundaries** to see which package supplies each section.

## What's Inside

| Workspace path  | Responsibility                                                                                      |
| --------------- | --------------------------------------------------------------------------------------------------- |
| `apps/host`     | Loads the catalog at runtime and keeps the cart state.                                              |
| `apps/catalog`  | Exposes `./Catalog` with search, filters and product details. Its standalone page has its own cart. |
| `packages/gear` | Supplies the product data, photos, styles and checkout that both apps import at build time.         |

Choose a product and an option. Add it to the cart and change the quantity.
Checkout applies the demo discount and clears the cart when you confirm. It takes no payment.

## Deploy

Use a Git repository with a remote and a commit. Sign in to Zephyr when the plugin prompts you.

```sh
pnpm exec vp run --dry-run vite-plus-host#build
pnpm build
```

The first command shows the task order without deploying.
The [host configuration](apps/host/vite.config.ts) makes the host build depend on `vite_plus_catalog#build`.
Both build tasks run without caching so each build deploys both apps.
The host declares the catalog in `zephyr:dependencies`. Zephyr supplies its URL in `zephyr-manifest.json`.
During development, the host uses a tab-specific override to load the local catalog.

## Check the store

```sh
pnpm typecheck
pnpm exec playwright install chromium
pnpm test
```

Playwright starts the local apps if necessary. To test a deployment, supply both URLs from the build output.

```sh
STORE_URL="<host URL>" CATALOG_URL="<catalog URL>" pnpm test
```

The tests check desktop and mobile shopping flows, image loading, page width and the catalog entry URL.
They also check for requests to local servers on deployed pages.

## Learn More

- [Vite+ workspace tasks and dependencies](https://viteplus.dev/guide/run)
- [Zephyr remote dependencies](https://docs.zephyr-cloud.io/features/remote-dependencies)
