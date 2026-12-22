---
name: Angular + Rsbuild Module Federation
slug: module-federation/angular-rsbuild
description: Angular micro-frontends using Rsbuild Module Federation, deployed with Zephyr Cloud
framework: angular
bundler: rsbuild
features: [module-federation, typescript]
complexity: intermediate
---

# Angular + Rsbuild Module Federation

NEVER LOCALHOST uses Angular 20.3.36 and Rsbuild. One host loads five independently built remotes.
The example includes its own product photos, fonts and styles. Each remote also runs as a standalone Angular app.

## Run the store

Use Node.js 24 and pnpm 10.33.0.

```bash
npx degit ZephyrCloudIO/zephyr-examples/module-federation/angular-rsbuild my-app
cd my-app
pnpm install --frozen-lockfile
pnpm dev
```

| Development app | Responsibilities or exposed modules |
| --- | --- |
| [`angular_rsbuild_host`](http://localhost:7360) | Navigation, layout, footer, cart state and release settings |
| [`angular_rsbuild_catalog`](http://localhost:7361) | `Hero`, `Catalog` and `Campaign` |
| [`angular_rsbuild_product`](http://localhost:7362) | `ProductDetail` and `Recommendations` |
| [`angular_rsbuild_checkout`](http://localhost:7363) | `Checkout` with cart quantities, discounts and demo orders |
| [`angular_rsbuild_account`](http://localhost:7364) | `Account` with profile and release controls |
| [`angular_rsbuild_design`](http://localhost:7365) | `v1` and `v2` with buttons, product cards and CSS tokens |

## Inspect the boundaries

Select **Boundaries** to show a colored outline and version tag for each region.
Select **Inspect Config** to see the bundler, module names, exposed modules and active entry URLs.

The store starts with **v1.4**. Select **See How Remotes Compose** to turn on the inspector and select **Split**.
Production uses v1.4 for the catalog and checkout. Canary uses v2.0 for products. Preview uses v2.0 for the account.
Select **Manage channels** under Account to change a region's release.
Select **v1.4** or **v2.0** to use one version throughout the store.

Release changes affect only this page. The cart keeps its contents when you switch versions.
The demo starts with three items and applies a 20% discount. Checkout takes no payment and stores no order.

## How federation works

The Nx adapter compiles Angular with Rsbuild 1 and Rspack.
It supports Angular 19 and 20. The app uses `@angular/ssr` 20.3.43 for adapter compatibility.
Rsbuild runs `@module-federation/rsbuild-plugin` and `zephyr-rsbuild-plugin` separately.
On localhost, the host uses Zephyr session overrides for the entries in `host/src/entries.ts`.
Each host import reads a remote's `mf-manifest.json` to locate `remoteEntry.js`.

The host renders each remote through `NgComponentOutlet`.
It passes the same store instance and the selected design system components to each region.
Angular signals keep the cart count, product selection and release channels in sync.
If one remote fails, the other regions stay available. A built-in v1.4 kit covers a design system outage.

## Deploy

Sign in to Zephyr or configure `ZE_SERVER_TOKEN` in your build environment.

```bash
pnpm build
```

Stop the development servers before you deploy. Rsbuild publishes development builds to the same Zephyr branch URLs.
Run `pnpm build` again after local development to restore production assets on those URLs.

The build deploys all five remotes before the host. Zephyr resolves the entries from the host's `zephyr:dependencies`.
To deploy only the product remote, run `pnpm --filter angular_rsbuild_product build`.

## Test

Keep the development servers running. Use a second terminal for the tests.

```bash
pnpm exec playwright install chromium
pnpm test
```

Set `HOST_URL` to the deployed host URL to test Zephyr instead.
The tests compare the inspector entries with browser requests, open each remote and simulate each remote failure.
They also check desktop and mobile shopping, release changes, cart totals and layout at six widths.

## Learn More

- [Angular Documentation](https://angular.dev)
- [Rsbuild Documentation](https://rsbuild.rs)
- [Rspack Documentation](https://rspack.dev)
- [Module Federation Documentation](https://module-federation.io)
- [Zephyr Cloud Docs](https://docs.zephyr-cloud.io)
