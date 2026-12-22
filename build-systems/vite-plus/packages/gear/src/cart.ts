import { useState } from "react";
import type { Line, Product } from "./contracts";
import { products } from "./products";

const initial: Line[] = [
  { product: products[0], option: "M", quantity: 2 },
  { product: products[4], option: products[4].options[0], quantity: 1 },
];

export function useCart() {
  const [lines, setLines] = useState(initial);
  function change({ product, option }: Line, delta: number) {
    setLines((current) => {
      const match = current.find(
        (item) => item.product.sku === product.sku && item.option === option,
      );
      if (!match) return delta > 0 ? [...current, { product, option, quantity: delta }] : current;
      return current
        .map((item) => (item === match ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0);
    });
  }
  return {
    lines,
    change,
    count: lines.reduce((total, line) => total + line.quantity, 0),
    add(product: Product, option: string) {
      change({ product, option, quantity: 1 }, 1);
      requestAnimationFrame(() =>
        document.getElementById("cart")?.scrollIntoView({ block: "nearest" }),
      );
    },
    complete: () => setLines([]),
  };
}
