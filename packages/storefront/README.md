# zephyr-examples-storefront

Shared UI for the NEVER LOCALHOST examples in [Zephyr Examples](https://github.com/ZephyrCloudIO/zephyr-examples).
Install this package in a standalone project with React 19 or Angular 20–22.
Each framework has its own entry point. The host and remotes configure federation and Zephyr in their own projects.

```tsx
import 'zephyr-examples-storefront/styles.css';
import { products } from 'zephyr-examples-storefront/catalog';
import { Hero, Button, Card } from 'zephyr-examples-storefront/react';

export function Home({ onShop }) {
  return <Hero product={products[0]} compose={onShop} ui={{ version: 'v1', Button, Card }} />;
}
```

Angular apps can import standalone views, the store and design system components from
`zephyr-examples-storefront/angular`. Use the Angular linker for partially compiled libraries.

For server rendering, import `zephyr-examples-storefront/server-catalog` and serve
`dist/public` at the site root. The browser catalog uses bundler imports for the same files.
The account view simulates channel selection. It does not change Zephyr settings.

## Develop the package

From `packages/storefront` in a full checkout, run `pnpm install --frozen-lockfile`,
`pnpm build` and `pnpm test`. The build copies the original photos and logo from
`module-federation/react-vite-rspack-webpack/shared`. Consumers use the published package
and do not need the examples repository.

## Host controls in 0.2.0

React hosts can import `StoreToolbar`, `StoreLogo`, `useChannels` and `useCart` from
`zephyr-examples-storefront/react`. Pass the catalog to `useCart(products)`. For session
storage, pass a fixed key as the second argument. The cart restores saved items after hydration.
Use the `navigation`, `cartLink` and `onSearch` props for router links and search.

Angular hosts can import `StoreToolbar` from `zephyr-examples-storefront/angular`.
Pass the host's `Store` and logo URL to `<store-toolbar>`. Handle its `search` and `config` events.

The controls change the local preview. The host loads the remotes and selects the design system.

## Shared hosts in 0.3.0

React hosts pass lazy views and design providers to `Storefront` from `zephyr-examples-storefront/react`.
The host owns the federation imports. Use `ProjectInspector` for project links and build commands.
Import `renderRemote` from `zephyr-examples-storefront/react/standalone` only in browser entry points that use React DOM 19.
The Aurora provider imports `zephyr-examples-storefront/aurora.css`.

Angular hosts provide `STOREFRONT` with their `StoreOptions` and render `<store-front />`.
The host supplies the remote loaders, app prefix, source URL, logo and bundler name.

For browser tests, import the shopping checks from `zephyr-examples-storefront/testing`.
Pass the page and expect function from the project's Playwright test runner.
