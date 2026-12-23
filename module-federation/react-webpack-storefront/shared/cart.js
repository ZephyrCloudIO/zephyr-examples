import { useState } from 'react';
import { products } from 'zephyr-examples-storefront/catalog';

const initial = [
  { product: products[0], option: 'M', quantity: 2 },
  { product: products[4], option: products[4].options[0], quantity: 1 },
];

export function useCart() {
  const [lines, setLines] = useState(initial);
  function change({ product, option }, delta) {
    setLines(current => {
      const match = current.find(
        item => item.product.sku === product.sku && item.option === option,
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
    add: (product, option) => change({ product, option }, 1),
    complete: () => setLines([]),
  };
}
