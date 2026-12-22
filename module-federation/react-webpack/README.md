---
name: React + Webpack Module Federation
slug: module-federation/react-webpack
description: Module Federation with React and Webpack 5, deployed with Zephyr Cloud
framework: react
bundler: webpack
features: [module-federation]
complexity: intermediate
---

# NEVER LOCALHOST · Zephyr Store

Two React 19 apps use Webpack 5 Module Federation. Zephyr deploys each app separately.
The host loads three components from one remote at runtime.

| Directory | Local URL | Responsibility |
| --- | --- | --- |
| app1 | [Host](http://localhost:6441) | Navigation, campaign, selected product, cart state and boundary inspector |
| app2 | [Remote](http://localhost:6442) | Catalog, product details and checkout |

## Run both apps

Use Node.js 24 and pnpm 10.33.0. Run these commands from this directory.
Sign in to Zephyr if prompted. The development servers can upload builds to Zephyr.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the [host](http://localhost:6441) after both servers start.
On localhost, the development host sets a Zephyr remote override for the current tab.
The deployed host uses the remote URL from Zephyr.

## Try the storefront

1. Select **See How Remotes Compose**. The outlines identify the host and each remote component.
2. Select **Apparel**. Select **Edge Hoodie** and compare the front and back views.
3. Select size **L**. Add the hoodie to the cart.
4. Check the host cart count and the remote total. The sample cart starts with three items.
   The fourth item increases the total from $160.00 to $230.40 after the 20% discount.
5. Change a quantity. Select **Proceed to Checkout** and place a demo order.

The demo clears the cart without sending an order or taking payment.
Reload the page to restore the sample cart.

## Trace the Webpack imports

The host uses `React.lazy` in [app1/src/App.js](app1/src/App.js).
The [remote configuration](app2/module-federation.config.js) exposes `./Catalog`, `./ProductDetail` and `./Checkout` through `remoteEntry.js`.
Both apps share React and React DOM as singletons.

[Shop.js](shared/Shop.js) passes product data and cart callbacks to these components.
Each component has its own loading and error states.
The [standalone remote](http://localhost:6442) imports the same components directly and runs with its own cart.
This directory contains all product data, images and styles.

## Run the browser checks

Stop any running development servers. Playwright starts both apps for the local tests.

```sh
pnpm exec playwright install chromium --only-shell
pnpm test
```

The tests check the remote entry, desktop and mobile shopping flows, standalone remote and product detail failure.

## Build and deploy

Run `pnpm build` with Zephyr credentials. The build deploys the remote first.
The host declares `webpack_store_remote` in `zephyr:dependencies`.
Zephyr resolves that dependency when Webpack builds the host.

Set `STORE_URL` to the deployed host URL and run `pnpm test` again.
The tests read the remote URL from the Zephyr manifest and check for requests to localhost.
Set `REMOTE_URL` to test a specific standalone remote deployment.
