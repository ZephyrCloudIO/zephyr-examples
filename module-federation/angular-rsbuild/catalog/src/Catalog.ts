import { NgComponentOutlet } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { StoreRegion } from '../../shared/region';
export { entry } from '../../shared/entry';

@Component({
  selector: 'store-catalog',
  imports: [NgComponentOutlet],
  templateUrl: './catalog.html',
})
export class Catalog extends StoreRegion {
  readonly categories = computed(() => ['', ...new Set(this.store().products.map(p => p.category))]);
  readonly query = signal('');
  readonly sort = signal(0);
  readonly visible = computed(() => {
    const term = this.query().trim().toLowerCase();
    const category = this.store().category();
    const matches = this.store().products.filter(p =>
      (!category || p.category === category) &&
      [p.name, p.category, p.sku].join(' ').toLowerCase().includes(term)
    );
    return this.sort() ? matches.sort((a, b) => this.sort() * (a.price - b.price)) : matches;
  });
}
