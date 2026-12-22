import type { Type } from '@angular/core';

export type Photo = { src: string; alt: string; objectPosition: string };
export type Product = {
  sku: string;
  name: string;
  category: string;
  price: number;
  badge: string;
  description: string;
  options: string[];
  image: Photo;
  looks: Photo[];
};
export type Line = { product: Product; option: string; quantity: number };

export const regions = ['catalog', 'product', 'checkout', 'account'] as const;
export type Region = typeof regions[number];
export type Channel = 'Production' | 'Canary' | 'Preview';
export type Version = 'v1' | 'v2';

export interface Kit {
  version: Version;
  tokens: Record<string, string>;
  Card: Type<unknown>;
  Button: Type<unknown>;
}
