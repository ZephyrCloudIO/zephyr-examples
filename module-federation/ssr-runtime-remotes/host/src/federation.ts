import type { UserOptions } from '@module-federation/runtime/types';
import { createInstance } from '@module-federation/runtime';
import type {
  AccountProps,
  CampaignProps,
  CardProps,
  CatalogProps,
  CheckoutProps,
  DetailProps,
  HeroProps,
  Kit,
  RecommendationsProps,
} from '../../shared/contracts';
import type { RenderInfo } from './render-info';
import { names, remotes, type RemoteName } from '../../shared/remotes';
import type { ComponentType } from 'react';
import React from 'react';
import ReactDOM from 'react-dom';

export type Modules = {
  catalog: {
    Hero: ComponentType<HeroProps>;
    Catalog: ComponentType<CatalogProps>;
    Campaign: ComponentType<CampaignProps>;
  };
  product: {
    ProductCard: ComponentType<CardProps>;
    ProductDetail: ComponentType<DetailProps>;
    Recommendations: ComponentType<RecommendationsProps>;
  };
  checkout: { Checkout: ComponentType<CheckoutProps> };
  account: { Account: ComponentType<AccountProps> };
  design: { v1: Kit; v2: Kit };
};

/** Name of this host's federation runtime, on the server and in the browser. */
export const HOST_NAME = 'ssr_runtime_remotes_host';

/**
 * The host's React, shared as a singleton: remote components render with this
 * copy, on the server and in the browser, so hooks work across the boundary.
 */
export const sharedReact: UserOptions['shared'] = {
  react: {
    version: React.version,
    lib: () => React,
    shareConfig: { singleton: true, requiredVersion: false },
  },
  'react-dom': {
    version: ReactDOM.version,
    lib: () => ReactDOM,
    shareConfig: { singleton: true, requiredVersion: false },
  },
};

export function createStoreRuntime() {
  return createInstance({ name: HOST_NAME, remotes: [], shared: sharedReact });
}

// Resolve every exposed module before rendering. In Node, finish the whole product
// container before another request can register a different release under the same name.
export async function loadContainer<K extends RemoteName>(
  runtime: ReturnType<typeof createStoreRuntime>,
  key: K,
  origin: string,
  server = false
): Promise<Modules[K]> {
  const { name, modules } = remotes[key];
  const entry = origin + (server ? '/server' : '') + '/mf-manifest.json';
  runtime.registerRemotes([{ name, entry }], { force: true });
  const results = await Promise.allSettled(
    modules.map(async id => {
      const exposed = await runtime.loadRemote<{ default: unknown }>(`${name}/${id}`);
      if (!exposed?.default) throw new Error(`Missing ${name}/${id} at ${entry}`);
      return [id, exposed.default];
    })
  );
  const exports = results.map(result => {
    if (result.status === 'rejected') throw result.reason;
    return result.value;
  });
  return Object.fromEntries(exports) as Modules[K];
}

export function describeConfig(info: RenderInfo, browserDemo: boolean) {
  return {
    host: { name: HOST_NAME, bundler: 'Vite', origin: info.hostOrigin },
    remotes: Object.fromEntries(
      names.map(key => {
        const { name, modules } = remotes[key];
        const origin = key === 'product' ? info.remoteOrigin : info.origins[key];
        return [
          key,
          {
            name,
            bundler: 'Rsbuild',
            modules: modules.map(id => `${name}/${id}`),
            entry: origin && `${origin}/mf-manifest.json`,
            serverEntry: !browserDemo && origin ? `${origin}/server/mf-manifest.json` : undefined,
            loaded: !info.unavailable.includes(key),
          },
        ];
      })
    ),
  };
}
