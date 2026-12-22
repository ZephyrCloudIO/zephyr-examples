import { Component } from '@angular/core';
import { fallback } from '../../shared/components';
import { Store } from '../../shared/store';
import { Hero } from './Hero';
import { Catalog } from './Catalog';
import { Campaign } from './Campaign';

@Component({
  selector: 'app-root',
  imports: [Hero, Catalog, Campaign],
  styles: `
    .top { color: var(--text); font-size: 20px; }
    #products { margin: 36px auto; }
  `,
  template: `
    <main class="page" [attr.data-inspect]="store.inspect() ? '' : null" data-ds="v1" [style]="ui.tokens">
      <h1 class="top">Catalog · Rsbuild</h1>
      <section class="remote hero" data-region="catalog">
        <span class="tag">catalog · Rsbuild · ds&#64;1.4</span>
        <store-hero [store]="store" [ui]="ui" />
      </section>
      <section id="products" class="standalone remote" data-region="catalog">
        <store-catalog [store]="store" [ui]="ui" />
        @if (store.selected(); as item) {
          <p role="status">{{ item.name }} · {{ item.description }}</p>
        }
      </section>
      <section class="remote campaign" data-region="catalog"><store-campaign [store]="store" [ui]="ui" /></section>
    </main>
  `,
})
export class AppComponent {
  readonly store = new Store();
  readonly ui = fallback;
}
