import { NgComponentOutlet } from '@angular/common';
import { Component, computed } from '@angular/core';
import { StoreRegion } from '../../shared/region';
export { entry } from '../../shared/entry';

@Component({
  selector: 'store-recommendations',
  imports: [NgComponentOutlet],
  template: `
    <h2>Frequently Federated Together</h2>
    <div class="grid">
      @for (product of recommended(); track product.sku) {
        <ng-container *ngComponentOutlet="ui().Card; inputs: {
          store: store(), product, photo: product.looks[0] ?? product.image
        }" />
      }
    </div>
  `,
})
export class Recommendations extends StoreRegion {
  readonly recommended = computed(() => [1, 3, 4, 5].map(index => this.store().products[index]!));
}
