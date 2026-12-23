export type Photo = { src: string; alt: string; objectPosition: string };
export type Product = {
  id: string;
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
