---
name: React + Rsbuild Module Federation
slug: module-federation/react-rsbuild
description: Module Federation with React and Rsbuild, deployed with Zephyr Cloud
framework: react
bundler: rsbuild
features: [module-federation]
complexity: intermediate
---

# NEVER LOCALHOST · React and Rsbuild

The consumer loads two design providers and four shopping remotes.
[The federation settings](shared/federation.ts) define the exposed modules.
Each [app configuration](consumer/rsbuild.config.ts) calls `withZephyr()`. The [shared settings](shared/rsbuild.ts) configure federation and share React and React DOM.
The `nl-` package prefix stands for NEVER LOCALHOST. Zephyr uses package names. Module Federation uses container names.

| Directory | Zephyr app | Federation container |
| --- | --- | --- |
| `consumer` | `nl-rsbuild-host` | `rsbuild_store` |
| `provider` | `nl-rsbuild-emerald` | `rsbuild_emerald` |

The host loads the Emerald provider at startup. The built-in fallback uses the same v1.4 components and styles.
The separate Aurora deployment loads on demand. **Manage channels** previews designs locally. To change the deployments selected by the host, update [its dependencies](consumer/zephyr.config.ts) and rebuild it.

[View the boundaries and design system screenshots in PR #229](https://github.com/ZephyrCloudIO/zephyr-examples/pull/229).

## Run the store

Use Node.js 24 and pnpm 10. Sign in to Zephyr when prompted.
The [storefront package](https://www.npmjs.com/package/zephyr-examples-storefront) supplies the views, catalog, styles and photos.
[The host](consumer/src/App.tsx) passes its remote imports to `Storefront`. It loads the Aurora provider when you first select v2.0 or Split.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the host](http://localhost:7200) after all apps start.

| Directory | Port | Federation name | Responsibility |
| --- | --- | --- | --- |
| `consumer` | 7200 | `rsbuild_store` | Navigation, layout, inspector, cart state and release channels |
| `provider` | 7201 | `rsbuild_emerald` | Obsidian Emerald v1.4 buttons, cards and theme |
| `provider-v2` | 7202 | `rsbuild_aurora` | Aurora Precision v2.0 buttons, cards and theme |
| `catalog` | 7203 | `rsbuild_catalog` | Hero, product grid, search, filters, sorting and campaign |
| `product` | 7204 | `rsbuild_product` | Recommendations, product details and options |
| `checkout` | 7205 | `rsbuild_checkout` | Cart quantities, discount and demo checkout |
| `account` | 7206 | `rsbuild_account` | Profile and release controls |

Select **Boundaries** to see which app owns each region. **Inspect Config** shows the remote entries.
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
To deploy a single remote, run `pnpm --filter nl-rsbuild-aurora build`.
