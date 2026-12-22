import { Component, computed, signal } from '@angular/core';
import type { Line, Product } from './contracts';
import { products } from './products';

@Component({
  selector: 'store-cart',
  templateUrl: './cart.component.html',
})
export class CartComponent {
  readonly lines = signal<Line[]>([
    { product: products[0]!, option: 'M', quantity: 2 },
    { product: products[4]!, option: products[4]!.options[0]!, quantity: 1 },
  ]);
  readonly count = computed(() => this.lines().reduce((n, line) => n + line.quantity, 0));
  readonly subtotal = computed(() =>
    this.lines().reduce((n, line) => n + line.product.price * line.quantity, 0)
  );
  readonly discount = computed(() => this.subtotal() * 0.2);
  readonly total = computed(() => this.money(this.subtotal() - this.discount()));

  readonly add = (product: Product, option: string) => {
    const match = this.lines().find(line => line.product.sku === product.sku && line.option === option);
    if (match) this.change(match, 1);
    else this.lines.update(lines => [...lines, { product, option, quantity: 1 }]);
    document.getElementById('cart')?.scrollIntoView({ block: 'nearest' });
  };

  change(line: Line, delta: number) {
    this.lines.update(lines => lines
      .map(item => item === line ? { ...item, quantity: item.quantity + delta } : item)
      .filter(item => item.quantity > 0)
    );
  }

  money(amount: number) {
    return '$' + amount.toFixed(2);
  }
}
