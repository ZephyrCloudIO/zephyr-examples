import {
  Component,
  computed,
  effect,
  ElementRef,
  signal,
  viewChild,
  type Type,
} from '@angular/core';
import { inject } from '@angular/core';
import type { Kit, Region, Version } from './contracts.js';
import { fallback } from './components.js';
import { StoreToolbar } from './StoreToolbar.js';
import { Store } from './store.js';
import { RemoteComponent } from './remote.component.js';

import { STOREFRONT } from './options.js';

const exposes = {
  catalog: ['Hero', 'Catalog', 'Campaign'],
  product: ['Recommendations', 'ProductDetail'],
  checkout: ['Checkout'],
  account: ['Account'],
  design: ['v1', 'v2'],
};

@Component({
  selector: 'store-front',
  imports: [RemoteComponent, StoreToolbar],
  templateUrl: './storefront.html',
})
export class Storefront {
  readonly options = inject(STOREFRONT);
  readonly logo = this.options.logo;
  readonly store = new Store();
  readonly kits = signal<Record<Version, Kit> | null | undefined>(undefined);
  readonly entries = signal<Record<string, string>>({});
  readonly config = computed(() =>
    JSON.stringify(
      {
        bundler: this.options.bundler,
        host: { name: this.options.prefix + 'store_host', url: location.origin },
        remotes: Object.entries(exposes).map(([role, modules]) => ({
          name: this.options.prefix + role,
          entry: this.entries()[role] ?? 'Loading',
          exposes: modules.map(name => './' + name),
        })),
      },
      null,
      2
    )
  );

  readonly hero = this.view('catalog', this.options.load.Hero(), 'Hero');
  readonly catalog = this.view('catalog', this.options.load.Catalog(), 'Catalog');
  readonly campaign = this.view('catalog', this.options.load.Campaign(), 'Campaign');
  readonly recommendations = this.view(
    'product',
    this.options.load.Recommendations(),
    'Recommendations'
  );
  readonly detail = this.view('product', this.options.load.ProductDetail(), 'ProductDetail');
  readonly checkout = this.view('checkout', this.options.load.Checkout(), 'Checkout');
  readonly account = this.view('account', this.options.load.Account(), 'Account');
  readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('productDialog');

  constructor() {
    Promise.all([this.options.load.v1(), this.options.load.v2()])
      .then(([v1, v2]) => {
        this.record('design', v1.entry);
        this.kits.set({ v1: v1.kit, v2: v2.kit });
      })
      .catch(() => {
        this.record('design', 'Unavailable');
        this.kits.set(null);
      });

    effect(() => {
      const dialog = this.dialog().nativeElement;
      if (this.store.selected()) dialog.showModal();
      else if (dialog.open) {
        dialog.close();
        document.getElementById('cart')?.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  kit(region?: Region): Kit {
    const mode = this.store.mode();
    const version =
      mode === 'split'
        ? region && this.store.channels()[region] !== 'Production'
          ? 'v2'
          : 'v1'
        : mode;
    return this.kits()?.[version] ?? fallback;
  }

  private readonly products = viewChild.required('products', { read: ElementRef<HTMLElement> });

  async search() {
    const catalog = await this.options.load.Catalog();
    catalog.focusSearch(this.products().nativeElement);
  }

  private record(role: string, entry: string) {
    this.entries.update(entries => ({ ...entries, [role]: entry }));
  }

  private view<N extends string>(
    region: Region,
    module: Promise<{ entry: string } & Record<N, Type<unknown>>>,
    name: N
  ) {
    const view = signal<Type<unknown> | null | undefined>(undefined);
    module
      .then(remote => {
        this.record(region, remote.entry);
        view.set(remote[name]);
      })
      .catch(() => {
        this.record(region, 'Unavailable');
        view.set(null);
      });
    return view;
  }
}
