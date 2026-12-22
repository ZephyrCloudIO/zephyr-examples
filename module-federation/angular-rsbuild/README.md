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

NEVER LOCALHOST is a six-product storefront. The Angular 20.3.36 host loads a standalone catalog component at runtime.
The host manages the campaign, cart, discount and demo checkout. The remote handles search, filters, sorting and product details.

## Run the store

Use Node.js 24 and pnpm 10.33.0.

```bash
npx degit ZephyrCloudIO/zephyr-examples/module-federation/angular-rsbuild my-app
cd my-app
pnpm install --frozen-lockfile
pnpm dev
```

Open the [host](http://localhost:6550) or the [standalone catalog](http://localhost:6551).
The catalog has its own cart when you run it separately.
Select **See How Remotes Compose** to show the boundaries. Select **Inspect Config** to see the remote name and entry type.

## How federation works

`@nx/angular-rsbuild` compiles Angular with Rsbuild 1 and Rspack.
The adapter requires Angular 19 or 20. This example uses Angular 20 with `@angular/ssr` 20.3.43.
Rsbuild runs `@module-federation/rsbuild-plugin` and `zephyr-rsbuild-plugin` as separate plugins.
The host reads `mf-manifest.json` to find the remote entry.

- `remote/` exposes `CatalogComponent` as `angular_rsbuild_remote/Catalog`.
- `host/` imports the component and renders it with `NgComponentOutlet`.
- `shared/` contains the product data, images, input types, styles and cart component for this example.
- Both apps use Angular signals, zoneless change detection and shared Angular singletons.

The host passes products and an `add` callback to the catalog.
The callback updates the cart by SKU and option. If the catalog fails to load, the host keeps the cart available.

The development entry is [`mf-manifest.json`](http://localhost:6551/mf-manifest.json).
Zephyr can resolve a deployed remote during development. Check the network requests to identify the active entry.

## Deploy

Sign in to Zephyr or configure `ZE_SERVER_TOKEN` in your build environment.

```bash
pnpm build
```

The build deploys the remote first. The host declares `angular_rsbuild_remote` in `zephyr:dependencies`.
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
- [Rsbuild Documentation](https://rsbuild.rs)
- [Rspack Documentation](https://rspack.dev)
- [Module Federation Documentation](https://module-federation.io)
- [Zephyr Cloud Docs](https://docs.zephyr-cloud.io)
