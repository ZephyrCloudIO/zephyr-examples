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

The Zephyr Store consumer loads a design system from one of two independently deployed providers.
Each provider exposes `./design` with a button, a product card and its own theme.
Module Federation shares React and React DOM as singletons.

| App | Port | Responsibility |
| --- | --- | --- |
| `consumer` | 6140 | Storefront, version selection, filters, cart and demo checkout |
| `provider` | 6141 | Obsidian Emerald v1.4, exposed by `rsbuild_emerald` |
| `provider-v2` | 6142 | Aurora Precision v2.0, exposed by `rsbuild_aurora` |

## Run the example

Use Node.js 24 and pnpm 10.33.0. Run these commands in this directory.
Sign in to Zephyr when prompted. The development servers also upload builds to Zephyr.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [Zephyr Store](http://localhost:6140) after all three servers start.
The consumer uses the application IDs from `zephyr-manifest.json` to set local URLs for this browser tab.
You can also open [Obsidian Emerald](http://localhost:6141) and [Aurora Precision](http://localhost:6142) separately.

## Switch providers

1. Select **Boundaries**. Dashed outlines mark the consumer. Solid outlines mark provider components.
2. Select **Inspect Config** to see the active provider's remote entry URL.
3. Open **Edge Hoodie**. Select a size and add it to the cart.
4. Select **v2.0**. The consumer loads Aurora Precision and keeps the cart and search filters.
5. Open **Inspect Config** again. Check that the provider URL changed.
6. Change the quantity and complete the demo checkout. The example clears the cart and takes no payment.

The consumer loads v1.4 first. If a switch fails, the active provider stays on screen.
If the first provider fails, select the other version.

## Deploy to Zephyr

Run `pnpm build` to check the types, deploy both providers and deploy the consumer.
Use a Git repository with a remote and sign in to Zephyr. In CI, supply `ZE_SERVER_TOKEN` through your secret manager.

The consumer declares both provider projects in `zephyr:dependencies` in `consumer/package.json`.
The Zephyr plugin resolves the deployed URLs and writes them to `zephyr-manifest.json`.
To deploy one provider separately, run `pnpm build-provider` or `pnpm build-provider-v2`.
Run `pnpm build-consumer` to resolve the new deployments.

## Check the example

```sh
pnpm typecheck
pnpm exec playwright install chromium --only-shell
pnpm test
```

Playwright starts the local servers or uses a running consumer.
To check a deployment, run `STORE_URL=https://your-consumer.example pnpm test` with your consumer URL.
The tests check both remote entries, provider failures, cart state, checkout and responsive layouts.
Deployment tests also check for requests to local servers.
