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

NEVER LOCALHOST is a six-product storefront. The Angular 21.2.28 host loads a standalone catalog component at runtime.
The host manages the campaign, cart, discount and demo checkout. The remote handles search, filters, sorting and product details.

## Run the store

Use Node.js 24 and pnpm 10.33.0.

```bash
npx degit ZephyrCloudIO/zephyr-examples/module-federation/angular-vite my-app
cd my-app
pnpm install --frozen-lockfile
pnpm dev
```

Open the [host](http://localhost:6552) or the [standalone catalog](http://localhost:6553).
The catalog has its own cart when you run it separately.
Select **See How Remotes Compose** to show the boundaries. Select **Inspect Config** to see the remote name and entry type.

## How federation works

The Angular CLI keeps its Vite configuration internal. This example runs Vite 8 directly with `@analogjs/vite-plugin-angular`.
`withZephyr({ mfConfig })` registers `@module-federation/vite` and the Zephyr runtime plugin.
The host imports the remote as an ES module through `remoteEntry.js`.

- `remote/` exposes `CatalogComponent` as `angular_vite_remote/Catalog`.
- `host/` imports the component and renders it with `NgComponentOutlet`.
- `shared/` contains the product data, images, input types, styles and cart component for this example.
- Both apps use Angular signals, zoneless change detection and shared Angular singletons.

The host passes products and an `add` callback to the catalog.
The callback updates the cart by SKU and option. If the catalog fails to load, the host keeps the cart available.

The development entry is [`remoteEntry.js`](http://localhost:6553/remoteEntry.js).
Zephyr can resolve a deployed remote during development. Check the network requests to identify the active entry.

## Deploy

Sign in to Zephyr or configure `ZE_SERVER_TOKEN` in your build environment.

```bash
pnpm build
```

The build deploys the remote first. The host declares `angular_vite_remote` in `zephyr:dependencies`.
Zephyr resolves that dependency for the host build.

## Test

Run these commands in a second terminal while both development servers run.

```bash
pnpm exec playwright install chromium
pnpm test
```

To test a deployment, set `HOST_URL` and `REMOTE_URL` to the two application URLs before you run `pnpm test`.
The tests check the remote request, responsive layout, product options, cart totals, demo checkout and catalog failure.
The demo starts with three items and applies a 20% discount. It takes no payment and stores no orders.

## Learn More

- [Angular Documentation](https://angular.dev)
- [Angular application build system](https://angular.dev/tools/cli/build-system-migration)
- [Angular custom build pipeline](https://angular.dev/ecosystem/custom-build-pipeline)
- [Vite Documentation](https://vite.dev)
- [Module Federation Documentation](https://module-federation.io)
- [Zephyr Cloud Docs](https://docs.zephyr-cloud.io)
