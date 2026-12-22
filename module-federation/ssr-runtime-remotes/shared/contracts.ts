import type { ComponentType } from 'react';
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

export type CardProps = {
  product: Product;
  open: (product: Product) => void;
  add: (product: Product, option: string) => void;
};
export type CatalogProps = Omit<CardProps, 'product'> & {
  Card: ComponentType<CardProps>;
  category: string;
  setCategory: (category: string) => void;
};
export type CheckoutProps = {
  lines: Line[];
  change: (line: Line, delta: number) => void;
  complete: () => void;
};
