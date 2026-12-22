import { NgComponentOutlet } from '@angular/common';
import { Component, computed, ElementRef, viewChild } from '@angular/core';
import { StoreRegion } from '../../shared/region';
export { entry } from '../../shared/entry';

@Component({
  selector: 'store-checkout',
  imports: [NgComponentOutlet],
  templateUrl: './checkout.html',
})
export class Checkout extends StoreRegion {
  readonly checkout = viewChild.required<ElementRef<HTMLDialogElement>>('checkout');
  readonly review = () => this.checkout().nativeElement.showModal();
  readonly complete = () => this.store().lines.set([]);
  readonly subtotal = computed(() =>
    this.store().lines().reduce((n, line) => n + line.product.price * line.quantity, 0)
  );
  readonly discount = computed(() => this.subtotal() * 0.2);
  readonly total = computed(() => this.money(this.subtotal() - this.discount()));

  money(amount: number) {
    return '$' + amount.toFixed(2);
  }
}
