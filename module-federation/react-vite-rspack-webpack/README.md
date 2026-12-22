---
name: React Multi-Bundler Module Federation
slug: module-federation/react-vite-rspack-webpack
description: Module Federation across Vite, Rspack, and Webpack bundlers, deployed with Zephyr Cloud
framework: react
bundler: webpack
features: [module-federation]
complexity: advanced
---

# NEVER LOCALHOST · Zephyr Store

This React 19 storefront uses Module Federation to load five remotes. Each remote also runs as a separate app.

| Directory | Bundler | Port | Responsibility |
| --- | --- | --- | --- |
| host | Vite | 5173 | Navigation, cart state, inspector and remote boundaries |
| remote | Vite | 5174 | Account and release channel demo |
| webpack | Webpack | 8080 | Quantities, discount and demo checkout |
| rspack | Rspack | 8081 | Campaign, product search, filters and sorting |
| product | Rspack | 8082 | Product details, options and recommendations |
| design-system | Rspack | 8083 | Two versions of the button and product card |

## Run the storefront

Use Node.js 24 and pnpm 10. Run these commands in this directory. Sign in to Zephyr when prompted.
The Rspack and Webpack development servers can upload builds to Zephyr.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [Zephyr Store](http://localhost:5173). Wait for all five remotes to start.
During development, the host uses the Zephyr manifest to set local remote URLs for the current tab.
Deployed hosts use the remote URLs from Zephyr.

## Try the demo

1. Select **See How Remotes Compose**. Each outline identifies the remote, bundler and design system version.
2. Select **Inspect Config** to see the development entries and shared React settings.
3. Select **Manage channels** under Account. Change the catalog to Canary.
   Split mode uses v1.4 for Production and v2.0 for Canary and Preview.
   The two versions are exports of one remote. The channel controls only change this page.
4. Select **Edge Hoodie** in the catalog. Select a size and add the hoodie to the cart.
5. Change the quantity. The host updates the cart count and Webpack applies a 20% discount.
6. Complete the demo order. The example clears the cart without sending an order or taking payment.

To test isolation, stop one remote and reload the host. The other regions stay available.
The host uses built-in v1.4 components if the design system fails to load.

## Check the example

```sh
pnpm typecheck
pnpm exec playwright install chromium --only-shell
pnpm test
```

Playwright uses the running storefront or starts it with `pnpm dev`.
The tests cover the shopping flow, design versions, responsive layout, checkout failure and all five standalone apps.

## Build and deploy

Run `pnpm build` with Zephyr credentials to deploy the five remotes and then the host.
For CI, supply `ZE_SERVER_TOKEN` through your secret manager.
The host declares the remote projects in its `zephyr:dependencies` field.

The example includes all photos and product data under `shared/`.
Edit `shared/products.ts` to change the assortment and `shared/store.css` to change the visual styles.
