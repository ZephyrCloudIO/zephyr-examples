import { Component, computed, input, signal } from '@angular/core';
import type { CatalogInputs, Photo, Product } from '../../shared/contracts';

@Component({
  selector: 'store-catalog',
  templateUrl: './catalog.component.html',
})
export class CatalogComponent {
  readonly products = input.required<CatalogInputs['products']>();
  readonly add = input.required<CatalogInputs['add']>();
  readonly categories = computed(() => ['', ...new Set(this.products().map(p => p.category))]);
  readonly query = signal('');
  readonly category = signal('');
  readonly sort = signal(0);
  readonly visible = computed(() => {
    const term = this.query().trim().toLowerCase();
    const matches = this.products().filter(p =>
      (!this.category() || p.category === this.category()) &&
      [p.name, p.category, p.sku].join(' ').toLowerCase().includes(term)
    );
    return this.sort() ? matches.sort((a, b) => this.sort() * (a.price - b.price)) : matches;
  });

  readonly selected = signal<Product | null>(null);
  readonly photo = signal<Photo | null>(null);
  readonly option = signal('');

  open(product: Product, dialog: HTMLDialogElement) {
    this.selected.set(product);
    this.photo.set(product.looks[0] ?? product.image);
    this.option.set(product.options.includes('M') ? 'M' : product.options[0]!);
    dialog.showModal();
  }
}
