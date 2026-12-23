import type { ComponentType, ButtonHTMLAttributes, CSSProperties } from 'react';

import type { Channels, Channel, Line, Photo, Product, Region, Version } from 'zephyr-examples-storefront/types';
export type * from 'zephyr-examples-storefront/types';

export type Kit = {
  version: Version;
  Button: ComponentType<ButtonHTMLAttributes<HTMLButtonElement>>;
  Card: ComponentType<{
    product: Product;
    photo: Photo;
    open: (product: Product) => void;
    quickAdd?: { option: string; add: () => void };
    build?: string;
  }>;
  tokens: CSSProperties & Record<`--${string}`, string>;
};
export type CardProps = {
  product: Product;
  open: (product: Product) => void;
  add: DetailProps['add'];
  ui: Kit;
};
export type CatalogProps = {
  ProductCard?: ComponentType<CardProps>;
  add?: DetailProps['add'];
  products: Product[];
  open: (product: Product) => void;
  ui: Kit;
  category: string;
  setCategory: (category: string) => void;
};
export type HeroProps = { product: Product; compose: () => void; ui: Kit };
export type CampaignProps = { group: Photo; portrait: Photo };
export type DetailProps = {
  product: Product;
  ui: Kit;
  add: (product: Product, option: string) => void;
};
export type RecommendationsProps = Pick<CatalogProps, 'products' | 'open' | 'ui'>;
export type CheckoutProps = {
  lines: Line[];
  change: (line: Line, delta: number) => void;
  complete: () => void;
  ui: Kit;
};
export type AccountProps = {
  channels: Channels;
  release: (region: Region, channel: Channel) => void;
  ui: Kit;
};
