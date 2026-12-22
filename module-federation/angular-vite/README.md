---
name: Angular + Vite Module Federation
slug: module-federation/angular-vite
description: Angular micro-frontends using Vite Module Federation, deployed with Zephyr Cloud
framework: angular
bundler: vite
features: [module-federation, typescript]
complexity: intermediate
---

# Angular + Vite Module Federation

NEVER LOCALHOST uses a native Angular host and five independently deployed remotes.
Each remote also runs as a standalone Angular app.

## Run the store

Use Node.js 24 and pnpm 10.33.0.

```bash
npx degit ZephyrCloudIO/zephyr-examples/module-federation/angular-vite my-app
cd my-app
pnpm install --frozen-lockfile
pnpm dev
```

| Development app | Zephyr | Responsibilities or exposed modules |
| --- | --- | --- |
| [`angular_vite_host`](http://localhost:7370) | [Open host](https://zackary-chapple-34399-angular-vite-host-zephyr-ex-92d716c35-ze.zephyrcloud.app/) | Navigation, layout, footer, cart state and release settings |
| [`angular_vite_catalog`](http://localhost:7371) | [Open catalog](https://zackary-chapple-34315-angular-vite-catalog-zephyr-70a5f572e-ze.zephyrcloud.app/) | `Hero`, `Catalog` and `Campaign` |
| [`angular_vite_product`](http://localhost:7372) | [Open product](https://zackary-chapple-34342-angular-vite-product-zephyr-780b4a6e1-ze.zephyrcloud.app/) | `ProductDetail` and `Recommendations` |
| [`angular_vite_checkout`](http://localhost:7373) | [Open checkout](https://zackary-chapple-34324-angular-vite-checkout-zephy-96ff2fd75-ze.zephyrcloud.app/) | `Checkout` with cart quantities, discounts and demo orders |
| [`angular_vite_account`](http://localhost:7374) | [Open account](https://zackary-chapple-34298-angular-vite-account-zephyr-7020dbc05-ze.zephyrcloud.app/) | `Account` with profile and release controls |
| [`angular_vite_design`](http://localhost:7375) | [Open design](https://zackary-chapple-34333-angular-vite-design-zephyr--3457af723-ze.zephyrcloud.app/) | `v1` and `v2` with buttons, product cards and CSS tokens |

## Inspect the boundaries

Select **Boundaries** to show each region and its design system version.
**Inspect Config** lists the bundler, module names, exposed modules and active entry URLs.

The store starts with **v1.4**. **See How Remotes Compose** turns on the inspector and selects **Split**.
Production uses v1.4 for catalog and checkout. Canary uses v2.0 for product. Preview uses v2.0 for account.
Use **Manage channels** under Account to change a release without resetting the cart.
Changes apply to the current page. Checkout takes no payment.

## How federation works

Analog compiles Angular 22 with Vite 8 and TypeScript 6.
`withZephyr({ mfConfig })` registers the federation plugin.
Vite registers lazy remotes one at a time. The host reads `zephyr-manifest.json` and assigns each deployed entry during registration.
In development, the host uses the local entries in `host/src/remotes.ts`.

Each app declares its port and federation boundary in `vite.config.ts`.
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

Sign in to Zephyr or set `ZE_SERVER_TOKEN` in your build environment.
Run `pnpm build` to check types and deploy the five remotes before the host.
To deploy only the product remote, run `pnpm --filter angular_vite_product build`.
