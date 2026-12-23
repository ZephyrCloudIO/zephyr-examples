import { Component } from '@angular/core';
import { fallback, Store } from 'zephyr-examples-storefront/angular';
import { Checkout } from './Checkout';

@Component({
  selector: 'app-root',
  imports: [Checkout],
  template: `
    <main class="standalone remote" data-ds="v1" [style]="ui.tokens">
      <h1>Checkout · Rsbuild</h1>
      <section class="panel"><store-checkout [store]="store" [ui]="ui" /></section>
    </main>
  `,
})
export class AppComponent {
  readonly store = new Store();
  readonly ui = fallback;
}
