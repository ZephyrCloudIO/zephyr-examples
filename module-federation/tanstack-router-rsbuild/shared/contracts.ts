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

export type DetailProps = {
  productId: string;
  add: (product: Product, option: string) => void;
};

export type CheckoutProps = {
  lines: Line[];
  change: (line: Line, delta: number) => void;
  complete: () => void;
};
