---
name: React + Webpack Module Federation
slug: module-federation/react-webpack
description: Module Federation with React and Webpack 5, deployed with Zephyr Cloud
framework: react
bundler: webpack
features: [module-federation]
complexity: intermediate
---

# NEVER LOCALHOST · React and Webpack

[The federation definitions](federation.js) list the five remotes and their modules.
Each [app configuration](host/webpack.config.js) applies `withZephyr()`. The [shared settings](storefront.js) configure loaders and share React and React DOM.
The workspace pins Webpack to the tested minor release to prevent unexpected federation changes.
The host stores the cart in this tab. Reloading the page preserves selected items.

The development build uses local entries. **Inspect Config** reads the active federation runtime.
Compare the URLs in **Inspect Config** with the requests for each remote entry.

## Run the store

Use Node.js 24 and pnpm 10. Sign in to Zephyr when prompted.
The [storefront package](https://www.npmjs.com/package/zephyr-examples-storefront) supplies the views, catalog, styles and photos.
[The host](host/src/App.js) passes its Webpack remote imports and cart storage key to `Storefront`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the host](http://localhost:7320) after all apps start.

| App | Local URL | Responsibility |
| --- | --- | --- |
| Host | [7320](http://localhost:7320) | Navigation, layout, footer, inspector and shared state |
| Catalog | [7321](http://localhost:7321) | Hero, product grid, search, filters, sorting and campaign |
| Product | [7322](http://localhost:7322) | Recommendations, product details and size selection |
| Checkout | [7323](http://localhost:7323) | Cart quantities, discount and demo checkout |
| Account | [7324](http://localhost:7324) | Profile and release channels |
| Design system | [7325](http://localhost:7325) | Versioned buttons, cards and design tokens |

Select **Boundaries** to see which app owns each region. **Inspect Config** shows the remote entries.
The design remote exposes two themes in one deployment. The host includes the v1.4 fallback.
Use **DS** to compare v1.4 and v2.0. In **Split**, change a region under **Account → Manage channels**.
These settings affect only the current tab. They do not change Zephyr tags or deployments.

## Test and deploy

Stop the development servers before testing. Playwright starts them automatically.

```sh
pnpm exec playwright install chromium
pnpm test
```

Set `STORE_URL` to the deployed host URL to test a deployment.
Stop the development servers before you deploy. Run `pnpm build` in a Git repository with a remote.
The build deploys the remotes before the host. Use the URLs in the build log.
To deploy a single remote, run `pnpm -C product build`.
