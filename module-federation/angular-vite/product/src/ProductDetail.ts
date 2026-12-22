import { NgComponentOutlet } from '@angular/common';
import { Component, computed, linkedSignal } from '@angular/core';
import { StoreRegion } from '../../shared/region';
export { entry } from '../../shared/entry';

@Component({
  selector: 'store-detail',
  imports: [NgComponentOutlet],
  templateUrl: './detail.html',
})
export class ProductDetail extends StoreRegion {
  readonly item = computed(() => this.store().selected() ?? this.store().products[0]!);
  readonly photo = linkedSignal(() => this.item().looks[0] ?? this.item().image);
  readonly option = linkedSignal(() => this.item().options.includes('M') ? 'M' : this.item().options[0]!);

  readonly add = () => {
    this.store().add(this.item(), this.option());
    this.store().selected.set(null);
  };
}
