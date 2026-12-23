import { Component } from '@angular/core';
import { Checkout, fallback, Store } from 'zephyr-examples-storefront/angular';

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
