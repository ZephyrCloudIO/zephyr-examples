---
name: React + Rsbuild Module Federation Storefront
slug: module-federation/react-rsbuild-storefront
description: NEVER LOCALHOST storefront with independent product, catalog, checkout, account and design system remotes
framework: react
bundler: rsbuild
features: [module-federation]
complexity: intermediate
---

# NEVER LOCALHOST · React and Rsbuild

The storefront imports its views, catalog, styles and photos from [zephyr-examples-storefront](https://www.npmjs.com/package/zephyr-examples-storefront). The project runs on its own after you copy this directory. For the original starter, see [react-rsbuild](../react-rsbuild).

The Zephyr Store host loads six independent remotes with Rsbuild 2 and Module Federation 2.
Two providers expose the same design system interface. The host selects the provider for each shopping region at runtime.

For live links, use the Zephyr URLs that `pnpm build` prints for each app.

| Directory | Port | Federation name | Responsibility |
| --- | --- | --- | --- |
| `consumer` | 7200 | `rsbuild_store` | Navigation, layout, inspector, cart state and release channels |
| `provider` | 7201 | `rsbuild_emerald` | Obsidian Emerald v1.4 buttons, cards and theme |
| `provider-v2` | 7202 | `rsbuild_aurora` | Aurora Precision v2.0 buttons, cards and theme |
| `catalog` | 7203 | `rsbuild_catalog` | Hero, product grid, search, filters, sorting and campaign |
| `product` | 7204 | `rsbuild_product` | Recommendations, product details and options |
| `checkout` | 7205 | `rsbuild_checkout` | Cart quantities, discount and demo checkout |
| `account` | 7206 | `rsbuild_account` | Profile and release controls |

The channel controls simulate design changes in this tab. They do not change Zephyr tags, environments or deployments.

## Storefront walkthrough

**Boundaries** shows which app owns each region. The labels identify the app, bundler and active design system version. Turn it off to see the storefront as a shopper does.

| Boundaries off · v1.4 | Boundaries on · v1.4 |
| --- | --- |
| [![Storefront with the Edge Hoodie, product grid and cart](docs/boundaries-off.png)](docs/boundaries-off.png) | [![Colored outlines identify the host, catalog, product, checkout and account](docs/boundaries-on.png)](docs/boundaries-on.png) |

The **DS** switch lets teams preview a design system upgrade one region at a time. Select **v1.4** for Obsidian Emerald or **v2.0** for Aurora Precision across the store. **Split** uses a local channel setting for each region.

| v2.0 everywhere | Split · two versions on one page |
| --- | --- |
| [![All regions use Aurora Precision with blue cards and gradient buttons](docs/ds-v2.png)](docs/ds-v2.png) | [![Catalog and checkout use v1.4 while recommendations and account use v2.0](docs/ds-split.png)](docs/ds-split.png) |

In **Split**, compare the green checkout button with the blue **Manage channels** button. Catalog and checkout keep v1.4 while product recommendations and account use v2.0. The cart keeps all three items and the $160 total. Switching versions affects only your page.

## Run the example

Use Node.js 24 and pnpm 10.33.0. Run these commands in this directory.
Sign in to Zephyr when prompted. Each server compiles its entry points at startup and uploads a development build to Zephyr.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [Zephyr Store](http://localhost:7200) after the seven servers start.
During development, the host uses the Zephyr manifest to set local remote URLs for this browser tab.
Each remote also runs separately on its own port.

## Inspect the storefront

1. Select **Boundaries** to see the host and four shopping regions. Each tag shows the bundler and active design system version.
2. Select **Inspect Config** to see the module names, remote entries and shared React settings.
3. Select **See How Remotes Compose** to enable boundaries and **Split** mode.
4. Select **Manage channels** under Account. Change the catalog to Canary. Its cards now use Aurora Precision.
5. Open **Edge Hoodie**. Select a size and add it to the cart.
6. Switch between **v1.4** and **v2.0**. The host keeps the cart, filters and channel settings.
7. Change the quantity and complete the demo checkout. The host clears the cart without taking payment.

The default version is v1.4. In Split mode, Production uses v1.4 and Canary and Preview use v2.0.
Catalog and checkout start on Production. Product starts on Canary. Account starts on Preview.
These controls only change the current page.

The host loads Aurora Precision when you first select Split or v2.0.
If a provider fails, the host uses the available v1.4 components or its built-in copy.
If a shopping remote fails, its regions show a reload action. Other remotes stay available.

## Build and deploy

Run `pnpm build` in a Git repository with a remote.
The command checks types and deploys the six remotes one at a time. It deploys the host last.
In CI, supply `ZE_SERVER_TOKEN` through a secret manager.

The host maps each federation name to a distinct Zephyr project in `consumer/package.json`.
Zephyr resolves the deployments and writes their URLs to `zephyr-manifest.json`.
The host and remotes share React and React DOM as singletons. See `shared/federation.ts` for the exposed modules and development ports.

To deploy one provider, build its package. Then rebuild the host to resolve the new deployment.

```sh
pnpm --filter nl-rsbuild-aurora build
pnpm --filter nl-rsbuild-host build
```

Use `nl-rsbuild-emerald` for v1.4. Both providers expose `./design`.
The host uses `loaded-first` so an unavailable entry cannot block the other remotes at startup.

## Check the storefront

```sh
pnpm typecheck
pnpm exec playwright install chromium --only-shell
pnpm test
```

Playwright starts the local servers or uses a running host.
To check a deployment, set `STORE_URL` to the deployed host URL and run `pnpm test`.
The tests check each manifest, entry, standalone app, release selection, shopping flow and failure boundary.
They also check responsive layouts and detect requests to local servers from the deployed storefront.
