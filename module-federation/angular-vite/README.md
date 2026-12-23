---
name: Angular + Vite Module Federation
slug: module-federation/angular-vite
description: Angular micro-frontends using Vite Module Federation, deployed with Zephyr Cloud
framework: angular
bundler: vite
features: [module-federation, typescript]
complexity: intermediate
---

# NEVER LOCALHOST · Angular and Vite

Each app declares its port and federation settings in `vite.config.ts`.
[The shared configuration](storefront.config.ts) uses Analog to compile Angular 22 and registers federation with `withZephyr({ mfConfig })`.
The apps share Angular and the storefront library as singletons to prevent duplicate component IDs.

[The host](host/src/main.ts) registers all five [entries](host/src/entries.ts) before it loads the first view.
The Zephyr runtime resolves deployed URLs. Development uses the local servers.

## Run the store

Use Node.js 24 and pnpm 10. Sign in to Zephyr when prompted.
The [storefront package](https://www.npmjs.com/package/zephyr-examples-storefront) supplies the views, catalog, styles and photos.
[The host](host/src/app.component.ts) passes its Vite remote loaders to the shared Angular storefront through `STOREFRONT`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the host](http://localhost:7370) after all apps start.
Zephyr stays active in development. A development build can replace the deployment at your branch URL.

| Development app | Responsibilities or exposed modules |
| --- | --- |
| [`angular_vite_store_host`](http://localhost:7370) | Navigation, layout, footer, cart state and release settings |
| [`angular_vite_catalog`](http://localhost:7371) | `Hero`, `Catalog` and `Campaign` |
| [`angular_vite_product`](http://localhost:7372) | `ProductDetail` and `Recommendations` |
| [`angular_vite_checkout`](http://localhost:7373) | `Checkout` with cart quantities, discounts and demo orders |
| [`angular_vite_account`](http://localhost:7374) | `Account` with profile and release controls |
| [`angular_vite_design`](http://localhost:7375) | `v1` and `v2` with buttons, product cards and CSS tokens |

Select **Boundaries** to see which app owns each region. **Inspect Config** shows the remote entries.
The design remote exposes two themes in one deployment. The host includes the v1.4 fallback.
Use **DS** to compare v1.4 and v2.0. In **Split**, change a region under **Account → Manage channels**.
These settings affect only the current tab. They do not change Zephyr tags or deployments.

## Test and deploy

Playwright starts the development servers when needed.

```sh
pnpm exec playwright install chromium
pnpm test
```

Set `HOST_URL` to the deployed host URL to test a deployment.
Stop the development servers before you deploy. Run `pnpm build` in a Git repository with a remote.
The build deploys the remotes before the host. Use the URLs in the build log.
To deploy a single remote, run `pnpm --filter angular_vite_product build`.
