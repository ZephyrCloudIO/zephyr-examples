import { computed, signal } from '@angular/core';
import type { Channel, Line, Product, Region, Version } from './contracts.js';
import { campaign, products } from '../catalog.js';

// Each standalone app creates its own store. Federated views receive the host instance.
export class Store {
  readonly products = products;
  readonly campaign = campaign;
  readonly category = signal('');
  readonly selected = signal<Product | null>(null);
  readonly inspect = signal(false);
  readonly mode = signal<Version | 'split'>('v1');
  readonly channels = signal<Record<Region, Channel>>({
    catalog: 'Production', product: 'Canary', checkout: 'Production', account: 'Preview',
  });

  readonly compose = () => {
    this.inspect.set(true);
    this.mode.set('split');
  };

  release(region: Region, channel: Channel) {
    this.channels.update(current => ({ ...current, [region]: channel }));
    this.mode.set('split');
  }

  readonly lines = signal<Line[]>([
    { product: products[0]!, option: 'M', quantity: 2 },
    { product: products[4]!, option: products[4]!.options[0]!, quantity: 1 },
  ]);
  readonly count = computed(() => this.lines().reduce((n, line) => n + line.quantity, 0));

  add(product: Product, option: string) {
    const match = this.lines().find(line => line.product.sku === product.sku && line.option === option);
    if (match) this.change(match, 1);
    else this.lines.update(lines => [...lines, { product, option, quantity: 1 }]);
  }

  change(line: Line, delta: number) {
    this.lines.update(lines => lines
      .map(item => item === line ? { ...item, quantity: item.quantity + delta } : item)
      .filter(item => item.quantity > 0)
    );
  }
}
