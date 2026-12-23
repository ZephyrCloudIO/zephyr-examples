import type { ComponentType, ButtonHTMLAttributes } from 'react';
import type { Region, Channel, Channels, Line, Photo, Product, Version } from '../types.js';
export type * from '../types.js';
export type Kit = {
  version: Version;
  Button: ComponentType<ButtonHTMLAttributes<HTMLButtonElement>>;
  Card: ComponentType<{ product: Product; photo: Photo; open: (product: Product) => void }>;
};
export type CatalogProps = {
  products: Product[];
  open: (product: Product) => void;
  ui: Kit;
  category: string;
  setCategory: (category: string) => void;
};
export type HeroProps = {
  shopLink?: import('react').ReactNode;
  product: Product;
  compose: () => void;
  ui: Kit;
};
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
