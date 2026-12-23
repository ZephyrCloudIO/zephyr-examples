import { Component } from '@angular/core';
import { ProductDetail, Recommendations, fallback, Store } from 'zephyr-examples-storefront/angular';

@Component({
  selector: 'app-root',
  imports: [ProductDetail, Recommendations],
  template: `
    <main class="standalone remote" data-ds="v1" [style]="ui.tokens">
      <h1>Product · Rsbuild</h1>
      <section class="panel">
        <h2>{{ (store.selected() ?? store.products[0]!).name }}</h2>
        <store-detail [store]="store" [ui]="ui" />
        <p role="status">{{ store.count() }} items in cart</p>
      </section>
      <section class="recs"><store-recommendations [store]="store" [ui]="ui" /></section>
    </main>
  `,
})
export class AppComponent {
  readonly store = new Store();
  readonly ui = fallback;
}
