import { useEffect, useState } from 'react';
import type { Line, Product } from './contracts';
import { products } from 'zephyr-examples-storefront/server-catalog';

const initial: Line[] = [
  { product: products[0], option: 'M', quantity: 2 },
  { product: products[4], option: products[4].options[0], quantity: 1 },
];

export function useCart() {
  // Restore after hydration so the initial markup always matches Fastify's HTML.
  const [saved, setLines] = useState<Line[]>();
  const lines = saved ?? initial;
  useEffect(() => {
    try {
      const data = sessionStorage.getItem('store-cart');
      if (!data) return;
      const restored: Line[] = [];
      for (const { sku, option, quantity } of JSON.parse(data)) {
        const product = products.find((item) => item.sku === sku);
        if (product?.options.includes(option) && Number.isSafeInteger(quantity) && quantity > 0) {
          restored.push({ product, option, quantity });
        }
      }
      setLines(restored);
    } catch {
      // The cart also works when storage is unavailable.
    }
  }, []);
  useEffect(() => {
    if (!saved) return;
    const items = saved.map(({ product, option, quantity }) => ({
      sku: product.sku,
      option,
      quantity,
    }));
    try {
      sessionStorage.setItem('store-cart', JSON.stringify(items));
    } catch {
      // Keep this page's in-memory cart.
    }
  }, [saved]);
  function change({ product, option }: Line, delta: number) {
    setLines((current = initial) => {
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
    add: (product: Product, option: string) => change({ product, option, quantity: 1 }, 1),
    complete: () => setLines([]),
  };
}
