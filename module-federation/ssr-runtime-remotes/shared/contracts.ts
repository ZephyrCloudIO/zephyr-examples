import type { ComponentType, ButtonHTMLAttributes, CSSProperties } from 'react';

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
export type Region = 'catalog' | 'product' | 'checkout' | 'account';
export type Channel = 'Production' | 'Canary' | 'Preview';
export type Channels = Record<Region, Channel>;
export type Version = 'v1' | 'v2';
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
