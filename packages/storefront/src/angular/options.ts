import { InjectionToken, type Type } from '@angular/core';
import type { Kit, Version } from './contracts.js';

type View =
  | 'Hero'
  | 'Catalog'
  | 'Campaign'
  | 'ProductDetail'
  | 'Recommendations'
  | 'Account'
  | 'Checkout';
export interface StoreOptions {
  bundler: string;
  prefix: string;
  logo: string;
  source: string;
  load: {
    [N in View]: () => Promise<
      { entry: string } & Record<N, Type<unknown>> &
        (N extends 'Catalog' ? { focusSearch(region: HTMLElement): void } : unknown)
    >;
  } & Record<Version, () => Promise<{ kit: Kit; entry: string }>>;
}
export const STOREFRONT = new InjectionToken<StoreOptions>('Storefront options');
