import { useEffect, useState } from 'react';
import type { Channel, Line, Product, Region } from '../types.js';
import { changeLine, initialCart, initialChannels } from '../state.js';

export function useChannels() {
  const [channels, setChannels] = useState(initialChannels);
  function release(region: Region, channel: Channel) {
    setChannels(current => ({ ...current, [region]: channel }));
  }
  return { channels, release };
}

/** Supply the catalog and optional session storage key when the cart mounts. */
export function useCart(products: readonly Product[], key?: string) {
  const [{ catalog, storageKey }] = useState(() => ({ catalog: products, storageKey: key }));
  const [initial] = useState(() => initialCart(catalog));
  const [saved, setLines] = useState<Line[]>();
  const lines = saved ?? initial;

  // Read browser storage after hydration. The first render must match the server.
  useEffect(() => {
    if (!storageKey) return;
    try {
      const data = sessionStorage.getItem(storageKey);
      if (!data) return;
      const restored: Line[] = [];
      for (const { sku, option, quantity } of JSON.parse(data)) {
        const product = catalog.find(item => item.sku === sku);
        if (product?.options.includes(option) && Number.isSafeInteger(quantity) && quantity > 0) {
          restored.push({ product, option, quantity });
        }
      }
      setLines(restored);
    } catch {
      // Keep the initial cart when storage is unavailable or invalid.
    }
  }, [storageKey, catalog]);

  useEffect(() => {
    if (!storageKey || !saved) return;
    const items = saved.map(({ product, option, quantity }) => ({ sku: product.sku, option, quantity }));
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      // The cart still works in memory.
    }
  }, [storageKey, saved]);

  function change(line: Line, delta: number) {
    setLines(current => changeLine(current ?? initial, line, delta));
  }

  return {
    lines, change,
    count: lines.reduce((total, line) => total + line.quantity, 0),
    add: (product: Product, option: string) => change({ product, option, quantity: 1 }, 1),
    complete: () => setLines([]),
  };
}
