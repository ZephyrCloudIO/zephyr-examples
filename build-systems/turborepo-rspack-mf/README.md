---

name: Turborepo + Rspack Module Federation
slug: build-systems/turborepo-rspack-mf
description: Turborepo monorepo with Rspack and Module Federation, deployed with Zephyr Cloud
framework: react
bundler: rspack
features: [module-federation, monorepo]
complexity: advanced
---

# NEVER LOCALHOST · Turborepo and Rspack

[The host task](turbo.json) depends on all five remote builds.
Run `pnpm turbo run build --dry` to inspect the task graph.
Each app calls `withZephyr()` in `rspack.config.ts` and uses [the Rspack factory](packages/rspack/index.ts).

`pnpm boundaries` checks package tags with `turbo boundaries`.
The host selects workspace builds through [its Zephyr configuration](apps/host/zephyr.config.ts). Development uses local servers.
Apps can import shared packages. Shared packages cannot import apps.
The host loads `remote_catalog/Hero` through federation. An import from the catalog source would violate the boundary.
The browser History API keeps product selection in the URL.

## Run the store

Use Node.js 24 and pnpm 10. Sign in to Zephyr when prompted.
The [storefront package](https://www.npmjs.com/package/zephyr-examples-storefront) supplies the views, catalog, styles and photos.
[The host](apps/host/src/App.tsx) passes the remote views to `Storefront`. [Config](apps/host/src/Config.tsx) supplies the build commands and deployment links.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the host](http://localhost:7420) after all apps start.

| Project            | Owner              | Responsibility                                   | Local port                    |
| ------------------ | ------------------ | ------------------------------------------------ | ----------------------------- |
| `turbo_store_host` | Storefront         | Navigation, layout, footer and shared state      | [7420](http://localhost:7420) |
| `turbo_catalog`    | Merchandising      | Hero, search, filters, product grid and campaign | [7421](http://localhost:7421) |
| `turbo_product`    | Product experience | Recommendations, product photos and options      | [7422](http://localhost:7422) |
| `turbo_checkout`   | Commerce           | Cart, discounts and demo orders                  | [7423](http://localhost:7423) |
| `turbo_account`    | Identity           | Profile and release channels                     | [7424](http://localhost:7424) |
| `turbo_design`     | Design systems     | Versioned buttons, cards and color tokens        | [7425](http://localhost:7425) |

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
To deploy a single remote, run `pnpm turbo run build --filter=turbo_catalog`.
