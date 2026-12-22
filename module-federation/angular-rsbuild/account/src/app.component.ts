import { Component } from '@angular/core';
import { fallback } from '../../shared/components';
import { Store } from '../../shared/store';
import { Account } from './Account';

@Component({
  selector: 'app-root',
  imports: [Account],
  template: `
    <main class="standalone remote" data-ds="v1" [style]="ui.tokens">
      <h1>Account · Rsbuild</h1>
      <section class="panel"><store-account [store]="store" [ui]="ui" /></section>
    </main>
  `,
})
export class AppComponent {
  readonly store = new Store();
  readonly ui = fallback;
}
