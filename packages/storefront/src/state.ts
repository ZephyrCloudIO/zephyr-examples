import type { Channels, Line, Product } from './types.js';

export const modes = { v1: 'v1.4', split: 'Split', v2: 'v2.0' } as const;
export type DesignMode = keyof typeof modes;

export function initialChannels(): Channels {
  return { catalog: 'Production', product: 'Canary', checkout: 'Production', account: 'Preview' };
}

export function initialCart(products: readonly Product[]): Line[] {
  const hoodie = products.find(product => product.id === 'edge-hoodie');
  const mug = products.find(product => product.id === 'snapshot-mug');
  const lines: Line[] = [];
  if (hoodie) lines.push({ product: hoodie, option: 'M', quantity: 2 });
  if (mug) lines.push({ product: mug, option: mug.options[0], quantity: 1 });
  return lines;
}

export function changeLine(lines: Line[], { product, option }: Line, delta: number): Line[] {
  const match = lines.find(item => item.product.sku === product.sku && item.option === option);
  if (!match) return delta > 0 ? [...lines, { product, option, quantity: delta }] : lines;
  return lines
    .map(item => item === match ? { ...item, quantity: item.quantity + delta } : item)
    .filter(item => item.quantity > 0);
}
