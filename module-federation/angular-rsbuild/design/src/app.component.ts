import { NgComponentOutlet } from '@angular/common';
import { Component } from '@angular/core';
import { Store } from 'zephyr-examples-storefront/angular';
import { kit as v1 } from './v1';
import { kit as v2 } from './v2';

@Component({
  selector: 'app-root',
  imports: [NgComponentOutlet],
  template: `
    <main class="standalone remote" data-ds="v1" [style]="kits[0].tokens">
      <h1>Design system · Rsbuild</h1>
      <div class="grid">
        @for (ui of kits; track ui.version) {
          <section [attr.data-ds]="ui.version" [style]="ui.tokens">
            <h2>{{ ui.version === 'v1' ? 'Obsidian Emerald v1.4' : 'Aurora Precision v2.0' }}</h2>
            <ng-container *ngComponentOutlet="ui.Card; inputs: { store, product, photo: product.image }" />
          </section>
        }
      </div>
      @if (store.selected(); as item) { <p role="status">{{ item.description }}</p> }
    </main>
  `,
})
export class AppComponent {
  readonly kits = [v1, v2] as const;
  readonly store = new Store();
  readonly product = this.store.products[0]!;
}
