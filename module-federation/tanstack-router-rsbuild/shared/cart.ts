import { useEffect, useState } from 'react';
import type { Line, Product } from './contracts';
import { products } from './products';

const key = 'zephyr-store:router:cart';

function restore(): Line[] {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) ?? '[]');
    return saved.flatMap(
      ({ sku, option, quantity }: { sku: string; option: string; quantity: number }) => {
        const product = products.find(item => item.sku === sku);
        return product &&
          product.options.includes(option) &&
          Number.isSafeInteger(quantity) &&
          quantity > 0
          ? [{ product, option, quantity }]
          : [];
      }
    );
  } catch {
    return [];
  }
}

export function useCart() {
  const [lines, setLines] = useState(restore);

  useEffect(() => {
    try {
      const items = lines.map(({ product, option, quantity }) => ({
        sku: product.sku,
        option,
        quantity,
      }));
      sessionStorage.setItem(key, JSON.stringify(items));
    } catch {
      // The cart still works in memory when the browser blocks storage.
    }
  }, [lines]);

  function change({ product, option }: Line, delta: number) {
    setLines(current => {
      const match = current.find(
        item => item.product.sku === product.sku && item.option === option
      );
      if (!match) return delta > 0 ? [...current, { product, option, quantity: delta }] : current;
      return current
        .map(item => (item === match ? { ...item, quantity: item.quantity + delta } : item))
        .filter(item => item.quantity > 0);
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
