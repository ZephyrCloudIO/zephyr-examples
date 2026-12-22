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
export type CatalogProps = {
  products: Product[];
  open: (product: Product) => void;
  category: string;
  setCategory: (category: string) => void;
};
export type HeroProps = { product: Product; compose: () => void };
export type CampaignProps = { group: Photo; portrait: Photo };
export type DetailProps = {
  product: Product;
  add: (product: Product, option: string) => void;
};
export type RecommendationsProps = Pick<CatalogProps, 'products' | 'open'>;
export type CheckoutProps = {
  lines: Line[];
  change: (line: Line, delta: number) => void;
  complete: () => void;
};
