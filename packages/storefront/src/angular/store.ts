import { changeLine, initialCart, initialChannels } from '../state.js';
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
  readonly channels = signal(initialChannels());

  readonly compose = () => {
    this.inspect.set(true);
    this.mode.set('split');
  };

  release(region: Region, channel: Channel) {
    this.channels.update(current => ({ ...current, [region]: channel }));
    this.mode.set('split');
  }

  readonly lines = signal(initialCart(products));
  readonly count = computed(() => this.lines().reduce((n, line) => n + line.quantity, 0));

  add(product: Product, option: string) {
    this.change({ product, option, quantity: 1 }, 1);
  }

  change(line: Line, delta: number) {
    this.lines.update(lines => changeLine(lines, line, delta));
  }
}
