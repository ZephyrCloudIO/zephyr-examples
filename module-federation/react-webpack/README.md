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

This React 19 example uses Webpack 5 Module Federation for the host and five independent remotes.
Each app has its own Webpack configuration, package name and Zephyr deployment.

| Directory | Local URL | Responsibility |
| --- | --- | --- |
| host | [7320](http://localhost:7320) | Navigation, layout, footer, inspector and shared state |
| catalog | [7321](http://localhost:7321) | Hero, product grid, search, filters, sorting and campaign |
| product | [7322](http://localhost:7322) | Recommendations, product details and size selection |
| checkout | [7323](http://localhost:7323) | Cart quantities, discount and demo checkout |
| account | [7324](http://localhost:7324) | Profile and release channels |
| design | [7325](http://localhost:7325) | Versioned buttons, cards and design tokens |

## Run the storefront

Use Node.js 24 and pnpm 10.33.0. Run these commands in this directory.
Sign in to Zephyr if prompted. The development servers can upload builds to Zephyr.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the [host](http://localhost:7320) after all six servers start.
On localhost, the development host sets Zephyr remote overrides for the current tab.
Use the other links to run each remote without the host.

## Inspect the boundaries

1. Select **Boundaries** to see the host and remote outlines. The tags identify the region, bundler and design system version.
2. Select **Inspect Config**. Compare the five remote entries with the network requests in your browser.
3. Select **See How Remotes Compose**. This enables the inspector and selects **Split**.
4. Select **Manage channels** under **Account**. Change the catalog to **Canary**.
5. Switch between **v1.4**, **Split** and **v2.0**. Check that the cart keeps its contents.

The storefront starts with v1.4. In Split mode, Production uses v1.4. Canary and Preview use v2.0.
The catalog and checkout start on Production. Product starts on Canary. Account starts on Preview.
Channel changes affect only the current page. Both versions come from the same design system remote.

## Trace a purchase

Select **Edge Hoodie** in the catalog. Select size **L** and add the hoodie to the cart.
The host updates the count from three to four. Checkout applies the 20% discount and updates the total from $160.00 to $230.40.
Select **Proceed to Checkout** and place a demo order. The demo clears the cart without taking payment.

[App.js](host/src/App.js) uses React lazy imports for the store components.
Each remote lists its exposed modules in its own `module-federation.config.js`.
[webpack.shared.js](webpack.shared.js) configures the Module Federation plugin and shares React and React DOM as singletons.

To check failure recovery, stop the checkout remote and reload the host.
The catalog and account remain available. Restart checkout and select **Reload page**.
If the design system fails to load, the host uses built-in v1.4 components and tokens.

## Test and deploy

Stop any running development servers before the local tests. Playwright starts the six apps.

```sh
pnpm exec playwright install chromium --only-shell
pnpm test
```

Run `pnpm build` with Zephyr credentials to deploy the five remotes and then the host.
The host declares each remote under `zephyr:dependencies`.
Zephyr resolves the remote entries for the host. To deploy one remote independently, run its build, for example `pnpm --filter webpack_store_product build`.

Set `STORE_URL` to the deployed host URL and run `pnpm test` again.
The tests read the Zephyr manifest and check the entries, inspector, shopping flows, failure recovery and standalone apps.
