---
name: Vite+ and Module Federation
slug: build-systems/vite-plus
description: Use Vite+ to build and deploy five independent React remotes before their storefront host with Zephyr Cloud.
framework: react
bundler: vite
features: [module-federation, monorepo, typescript]
complexity: advanced
---

# NEVER LOCALHOST · Vite+

[Vite+](apps/host/vite.config.ts) builds the five remotes before the host. Run `pnpm exec vp run --dry-run vite-plus-host#deploy` to inspect the task graph.
Each task skips caching so the Zephyr plugin runs on every build.

[The federation settings](federation.ts) define module names and development ports.
[The host](apps/host/src/main.tsx) registers every remote before the first request. The Zephyr runtime selects deployed entries and applies per-tab overrides.
The Vite alias matches the exact `dependencies.vite` value in the installed `vite-plus` package. Update both together so the plugins use the same engine.

## Run the store

Use Node.js 24 and pnpm 10. Sign in to Zephyr when prompted.
The [storefront package](https://www.npmjs.com/package/zephyr-examples-storefront) supplies the views, catalog, styles and photos.
[The host](apps/host/src/App.tsx) uses `loadRemote` for the views and design providers it passes to `Storefront`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the host](http://127.0.0.1:7440) after all apps start.

| App             | Local port | Responsibility                                                |
| --------------- | ---------- | ------------------------------------------------------------- |
| `apps/host`     | 7440       | Navigation, layout, inspector, cart state and release choices |
| `apps/catalog`  | 7441       | Hero, product grid, search, filters, sorting and campaign     |
| `apps/product`  | 7442       | Product details, images, options and recommendations          |
| `apps/checkout` | 7443       | Quantities, discount, totals and demo checkout                |
| `apps/account`  | 7444       | Profile and release channels                                  |
| `apps/design`   | 7445       | Versioned buttons, cards and the v2.0 design tokens           |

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
To deploy a single remote, run `pnpm exec vp run vite_plus_product#build`.
