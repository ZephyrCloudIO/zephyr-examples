import type { ComponentType, CSSProperties } from 'react';
import type {
  CatalogProps as BaseCatalogProps,
  Kit as BaseKit,
  DetailProps,
  Photo,
  Product,
} from 'zephyr-examples-storefront/react';
export type * from 'zephyr-examples-storefront/react';

export type Kit = Omit<BaseKit, 'Card'> & {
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
export type CatalogProps = Omit<BaseCatalogProps, 'ui'> & {
  ProductCard?: ComponentType<CardProps>;
  add?: DetailProps['add'];
  ui: Kit;
};
