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

The Zephyr Store host loads six independently deployed remotes through Module Federation.
Two providers expose the same design system interface. The host selects the provider for each shopping region at runtime.

| Directory | Port | Federation name | Responsibility |
| --- | --- | --- | --- |
| `consumer` | 7200 | `rsbuild_store` | Navigation, layout, inspector, cart state and release channels |
| `provider` | 7201 | `rsbuild_emerald` | Obsidian Emerald v1.4 buttons, cards and theme |
| `provider-v2` | 7202 | `rsbuild_aurora` | Aurora Precision v2.0 buttons, cards and theme |
| `catalog` | 7203 | `rsbuild_catalog` | Hero, product grid, search, filters, sorting and campaign |
| `product` | 7204 | `rsbuild_product` | Recommendations, product details and options |
| `checkout` | 7205 | `rsbuild_checkout` | Cart quantities, discount and demo checkout |
| `account` | 7206 | `rsbuild_account` | Profile and release controls |

## Run the example

Use Node.js 24 and pnpm 10.33.0. Run these commands in this directory.
Sign in to Zephyr when prompted. Development servers can upload builds to Zephyr.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [Zephyr Store](http://localhost:7200) after the seven servers start.
The host sets local provider and shopping URLs for this browser tab through the Zephyr manifest.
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

Run `pnpm build` in a Git repository with a remote. The command checks types, deploys all six remotes, then deploys the host.
In CI, supply `ZE_SERVER_TOKEN` through a secret manager.

The host maps each federation name to a distinct Zephyr project in `consumer/package.json`.
Zephyr resolves the deployments and writes their URLs to `zephyr-manifest.json`.
The host and remotes share React and React DOM as singletons. See `shared/federation.ts` for the exposed modules and development ports.

To change one provider, run `pnpm build-provider` or `pnpm build-provider-v2`.
Run `pnpm build-consumer` to resolve new deployments.

## Verify the storefront

```sh
pnpm typecheck
pnpm exec playwright install chromium --only-shell
pnpm test
```

Playwright starts the local servers or uses a running host.
To check a deployment, set `STORE_URL` to the deployed host URL and run `pnpm test`.
The tests verify each manifest, entry, standalone app, release selection, shopping flow and failure boundary.
They also check responsive layouts and detect requests to local servers from the deployed storefront.
