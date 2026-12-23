import { useEffect, useState } from 'react';
import type { Line, Product } from 'zephyr-examples-storefront/react';
import { products } from 'zephyr-examples-storefront/catalog';

const key = 'zephyr-store:router:cart';

const initial: Line[] = [
  { product: products[0], option: 'M', quantity: 2 },
  { product: products[4], option: products[4].options[0], quantity: 1 },
];

function restore(): Line[] {
  try {
    const value = sessionStorage.getItem(key);
    if (!value) return initial;
    const saved = JSON.parse(value);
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
    return initial;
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
