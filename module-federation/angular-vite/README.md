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

NEVER LOCALHOST uses Angular 21.2.28 and Vite. One host loads five independently built remotes.
The example includes its own product photos, fonts and styles. Each remote also runs as a standalone Angular app.

## Run the store

Use Node.js 24 and pnpm 10.33.0.

```bash
npx degit ZephyrCloudIO/zephyr-examples/module-federation/angular-vite my-app
cd my-app
pnpm install --frozen-lockfile
pnpm dev
```

| Development app | Responsibilities or exposed modules |
| --- | --- |
| [`angular_vite_host`](http://localhost:7370) | Navigation, layout, footer, cart state and release settings |
| [`angular_vite_catalog`](http://localhost:7371) | `Hero`, `Catalog` and `Campaign` |
| [`angular_vite_product`](http://localhost:7372) | `ProductDetail` and `Recommendations` |
| [`angular_vite_checkout`](http://localhost:7373) | `Checkout` with cart quantities, discounts and demo orders |
| [`angular_vite_account`](http://localhost:7374) | `Account` with profile and release controls |
| [`angular_vite_design`](http://localhost:7375) | `v1` and `v2` with buttons, product cards and CSS tokens |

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

The Angular CLI keeps its Vite configuration internal. This example runs Vite 8 through `@analogjs/vite-plugin-angular`.
`withZephyr({ mfConfig })` registers `@module-federation/vite` and the Zephyr runtime plugin.
Vite registers lazy remotes separately. Before Angular starts, the host reads `zephyr-manifest.json`.
A runtime hook assigns each deployed `remoteEntry.js` URL as Vite registers the corresponding module.
In development, the host uses the local entries from `host/src/remotes.ts`.

The host renders each remote through `NgComponentOutlet`.
It passes the same store instance and the selected design system components to each region.
Angular signals keep the cart count, product selection and release channels in sync.
If one remote fails, the other regions stay available. A built-in v1.4 kit covers a design system outage.

## Deploy

Sign in to Zephyr or configure `ZE_SERVER_TOKEN` in your build environment.

```bash
pnpm build
```

The build deploys all five remotes before the host. Zephyr resolves the entries from the host's `zephyr:dependencies`.
To deploy only the product remote, run `pnpm --filter angular_vite_product build`.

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
- [Angular application build system](https://angular.dev/tools/cli/build-system-migration)
- [Angular custom build pipeline](https://angular.dev/ecosystem/custom-build-pipeline)
- [Vite Documentation](https://vite.dev)
- [Module Federation Documentation](https://module-federation.io)
- [Zephyr Cloud Docs](https://docs.zephyr-cloud.io)
