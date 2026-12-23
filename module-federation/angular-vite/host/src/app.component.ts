import { loadRemote } from '@module-federation/runtime';
import { Component, computed, effect, ElementRef, signal, viewChild, type Type } from '@angular/core';
import { fallback, StoreToolbar, type Kit, type Region, type Version, Store } from 'zephyr-examples-storefront/angular';
import logo from 'zephyr-examples-storefront/assets/zephyr.svg';
import { RemoteComponent } from './remote.component';

async function load<T>(id: string) {
  const remote = await loadRemote<T>(id);
  if (!remote) throw new Error(`Cannot load ${id}`);
  return remote;
}

const exposes = {
  catalog: ['Hero', 'Catalog', 'Campaign'],
  product: ['Recommendations', 'ProductDetail'],
  checkout: ['Checkout'],
  account: ['Account'],
  design: ['v1', 'v2'],
};

@Component({
  selector: 'app-root',
  imports: [RemoteComponent, StoreToolbar],
  templateUrl: './app.component.html',
})
export class AppComponent {
  readonly logo = logo;
  readonly store = new Store();
  readonly kits = signal<Record<Version, Kit> | null | undefined>(undefined);
  readonly entries = signal<Record<string, string>>({});
  readonly config = computed(() => JSON.stringify({
    bundler: 'Vite',
    host: { name: 'angular_vite_store_host', url: location.origin },
    remotes: Object.entries(exposes).map(([role, modules]) => ({
      name: 'angular_vite_' + role,
      entry: this.entries()[role] ?? 'Loading',
      exposes: modules.map(name => './' + name),
    })),
  }, null, 2));

  readonly hero = this.view('catalog', 'Hero');
  readonly catalog = this.view('catalog', 'Catalog');
  readonly campaign = this.view('catalog', 'Campaign');
  readonly recommendations = this.view('product', 'Recommendations');
  readonly detail = this.view('product', 'ProductDetail');
  readonly checkout = this.view('checkout', 'Checkout');
  readonly account = this.view('account', 'Account');
  readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('productDialog');

  constructor() {
    Promise.all([
      load<{ kit: Kit; entry: string }>('angular_vite_design/v1'),
      load<{ kit: Kit; entry: string }>('angular_vite_design/v2'),
    ])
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
    const version = mode === 'split'
      ? (region && this.store.channels()[region] !== 'Production' ? 'v2' : 'v1')
      : mode;
    return this.kits()?.[version] ?? fallback;
  }

  private readonly products = viewChild.required('products', { read: ElementRef<HTMLElement> });

  async search() {
    const catalog = await load<{ focusSearch(region: HTMLElement): void }>('angular_vite_catalog/Catalog');
    catalog.focusSearch(this.products().nativeElement);
  }

  private record(role: string, entry: string) {
    this.entries.update(entries => ({ ...entries, [role]: entry }));
  }

  private view<N extends string>(
    region: Region,
    name: N,
  ) {
    const view = signal<Type<unknown> | null | undefined>(undefined);
    load<{ entry: string } & Record<N, Type<unknown>>>(`angular_vite_${region}/${name}`).then(remote => {
      this.record(region, remote.entry);
      view.set(remote[name]);
    }).catch(() => {
      this.record(region, 'Unavailable');
      view.set(null);
    });
    return view;
  }
}
