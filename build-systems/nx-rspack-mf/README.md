---
name: Nx + Rspack Module Federation
slug: build-systems/nx-rspack-mf
description: Nx monorepo with Rspack and Module Federation, deployed with Zephyr Cloud
framework: react
bundler: rspack
features: [module-federation, monorepo]
complexity: advanced
---

# NEVER LOCALHOST · Nx and Rspack

This example targets Nx 24.1.1. The Nx CLI and ESLint plugin use the same exact version.
Nx runs the tasks and enforces import boundaries. Rspack configures federation directly.
The host declares five implicit dependencies in [its project settings](apps/host/package.json).
The `^build` rule in [nx.json](nx.json) builds remotes first. Run `pnpm nx graph` to inspect the graph.
Each app calls `withZephyr()` in `rspack.config.ts` and uses [the Rspack factory](tools/rspack/index.ts).

`pnpm boundaries` builds the Nx project graph and checks project tags with `@nx/enforce-module-boundaries`.
The host selects workspace builds through [its Zephyr configuration](apps/host/zephyr.config.ts). Development uses local servers.
Apps can import shared libraries. Shared libraries cannot import apps.
The host loads `remote_catalog/Hero` through federation. An import from the catalog source would violate the boundary.

## Run the store

Use Node.js 24 and pnpm 10. Sign in to Zephyr when prompted.
The [storefront package](https://www.npmjs.com/package/zephyr-examples-storefront) supplies the views, catalog, styles and photos.
[The host](apps/host/src/App.tsx) passes the remote views to `Storefront`. [Config](apps/host/src/Config.tsx) supplies the build commands and deployment links.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the host](http://localhost:7400) after all apps start.

| Project | Owner | Responsibility | Local port |
| --- | --- | --- | --- |
| `nx_store_host` | Storefront | Navigation, layout, footer and shared state | [7400](http://localhost:7400) |
| `nx_catalog` | Merchandising | Hero, search, filters, product grid and campaign | [7401](http://localhost:7401) |
| `nx_product` | Product experience | Recommendations, product photos and options | [7402](http://localhost:7402) |
| `nx_checkout` | Commerce | Cart, discounts and demo orders | [7403](http://localhost:7403) |
| `nx_account` | Identity | Profile and release channels | [7404](http://localhost:7404) |
| `nx_design` | Design systems | Versioned buttons, cards and color tokens | [7405](http://localhost:7405) |

Select **Boundaries** to see which app owns each region. **Inspect Config** shows the remote entries.
The design remote exposes two themes in one deployment. The host includes the v1.4 fallback.
Use **DS** to compare v1.4 and v2.0. In **Split**, change a region under **Account → Manage channels**.
These settings affect only the current tab. They do not change Zephyr tags or deployments.

## Test and deploy

Stop the development servers before testing. Playwright starts them automatically. Run `pnpm lint` to check imports and source files.

```sh
pnpm exec playwright install chromium
pnpm test
```

Set `STORE_URL` to the deployed host URL to test a deployment.
Stop the development servers before you deploy. Run `pnpm build` in a Git repository with a remote.
The build deploys the remotes before the host. Use the URLs in the build log.
To deploy a single remote, run `pnpm nx build nx_catalog --outputStyle=stream`.
