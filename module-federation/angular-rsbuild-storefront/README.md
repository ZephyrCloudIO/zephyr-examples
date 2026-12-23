---
name: Angular + Rsbuild Module Federation Storefront
slug: module-federation/angular-rsbuild-storefront
description: NEVER LOCALHOST storefront with independent product, catalog, checkout, account and design system remotes
framework: angular
bundler: rsbuild
features: [module-federation, typescript]
complexity: intermediate
---

# Angular + Rsbuild Module Federation

The storefront imports its views, catalog, styles and photos from [zephyr-examples-storefront](https://www.npmjs.com/package/zephyr-examples-storefront). The project runs on its own after you copy this directory. For the original starter, see [angular-rsbuild](../angular-rsbuild).

NEVER LOCALHOST uses a native Angular host and five independently deployed remotes.
Each remote also runs as a standalone Angular app.

The channel controls simulate design changes in this tab. They do not change Zephyr tags, environments or deployments.

## Run the store

Use the local links in this guide or the Zephyr URLs from your own `pnpm build` output.

Use Node.js 24 and pnpm 10.33.0.

```bash
npx degit ZephyrCloudIO/zephyr-examples/module-federation/angular-rsbuild-storefront my-app
cd my-app
pnpm install --frozen-lockfile
pnpm dev
```

| Development app | Responsibilities or exposed modules |
| --- | --- |
| [`angular_rsbuild_store_host`](http://localhost:7360) | Navigation, layout, footer, cart state and release settings |
| [`angular_rsbuild_catalog`](http://localhost:7361) | `Hero`, `Catalog` and `Campaign` |
| [`angular_rsbuild_product`](http://localhost:7362) | `ProductDetail` and `Recommendations` |
| [`angular_rsbuild_checkout`](http://localhost:7363) | `Checkout` with cart quantities, discounts and demo orders |
| [`angular_rsbuild_account`](http://localhost:7364) | `Account` with profile and release controls |
| [`angular_rsbuild_design`](http://localhost:7365) | `v1` and `v2` with buttons, product cards and CSS tokens |

## Inspect the boundaries

Select **Boundaries** to show each region and its design system version.
**Inspect Config** lists the bundler, module names, exposed modules and active entry URLs.

The store starts with **v1.4**. **See How Remotes Compose** turns on the inspector and selects **Split**.
Production uses v1.4 for catalog and checkout. Canary uses v2.0 for product. Preview uses v2.0 for account.
Use **Manage channels** under Account to preview a design without resetting the cart.
Changes apply to the current page. Checkout takes no payment.

## How federation works

The Nx adapter supports Angular 19 and 20 with Rsbuild 1. Its compiler uses TypeScript 5.8.3.
The adapter requires Angular SSR and loads Zone.js for this browser build.
Module Federation targets the adapter's `browser` environment. Zephyr resolves each `mf-manifest.json`, which identifies the remote entry.
On localhost, the host uses Zephyr session overrides for the entries in `host/src/entries.ts`.

Each app declares its port and federation boundary in `rsbuild.config.ts`.
The workspace shares build settings in `storefront.config.ts` and compiler settings in `tsconfig.json`.
The host uses `NgComponentOutlet` to pass one store and the selected design system to each region.
If a remote fails, other regions stay available. A built-in v1.4 kit covers a design system outage.

## Test and deploy

Run these checks in a second terminal while the development servers run.

```bash
pnpm typecheck
pnpm exec playwright install chromium
pnpm test
```

Set `HOST_URL` to the deployed host to test Zephyr instead.
The tests cover remote entries, standalone apps, failure isolation, release changes, shopping and responsive layout.

Stop the development servers before deployment. Rsbuild publishes development assets to the same Zephyr branch URLs.
Sign in to Zephyr or set `ZE_SERVER_TOKEN` in your build environment.
Run `pnpm build` to check types and deploy the five remotes before the host.
To deploy only the product remote, run `pnpm --filter angular_rsbuild_product build`.
