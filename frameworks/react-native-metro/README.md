---
name: React Native + Metro
slug: frameworks/react-native-metro
description: React Native app with Metro bundler and Module Federation, deployed with Zephyr Cloud
framework: react
bundler: metro
features: [module-federation]
complexity: advanced
---

# React Native + Metro (Zephyr)

The three apps and the RNEF adapter use the same `zephyr-metro-plugin` canary.
Version 1.11.1 passes bundle options to commands that expect a string array in
`@module-federation/metro@0.18.4`. The adapter must translate those arguments
and validate the platform before these packages can move to 1.11.1 together.

1. run `pnpm i`
2. run `pnpm build:ios:zephyr` to upload bundles to Zephyr
3. run `pnpm pods` to install pods
4. on Zephyr for each remote app create new environment for example `staging`
5. Open `apps/host/ios` in Xcode, in `Signing and Capabilities` choose your Team to signing build
6. run `pnpm release:ios:zephyr`

## Publish to remote to Zephyr

1. go to `apps/[app-name]`
2. run `pnpm bundle:ios:zephyr`

---------------------- 

# Run module federation without Zephyr

1. `pnpm build:ios` - build bundles
2. `pnpm serve:ios` - serve remotes locally
3. run `pnpm pods` to install pods
4. on Zephyr for each remote app create new environment for example `staging`
5. Open `apps/host/ios` in Xcode, in `Signing and Capabilities` choose your Team to signing build
6. in new terminal `pnpm release:ios` - build ios

## Change remote w/o Zephyr

1. go to `apps/[app-name]`
2. make any code change
3. `pnpm build:ios` - build bundles
4. `pnpm serve:ios` - serve remotes locally


# Clean cache

- `pnpm clean:ios`
