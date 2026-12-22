import { Component, computed, effect, ElementRef, signal, viewChild, type Type } from '@angular/core';
import { fallback } from '../../shared/components';
import { regions, type Kit, type Region, type Version } from '../../shared/contracts';
import { Store } from '../../shared/store';
import logo from '../../shared/zephyr.svg';
import { RemoteComponent } from './remote.component';

const exposes = {
  catalog: ['Hero', 'Catalog', 'Campaign'],
  product: ['Recommendations', 'ProductDetail'],
  checkout: ['Checkout'],
  account: ['Account'],
  design: ['v1', 'v2'],
};

@Component({
  selector: 'app-root',
  imports: [RemoteComponent],
  templateUrl: './app.component.html',
})
export class AppComponent {
  readonly logo = logo;
  readonly store = new Store();
  readonly regions = regions;
  readonly modes = ['v1', 'split', 'v2'] as const;
  readonly labels = { v1: 'v1.4', split: 'Split', v2: 'v2.0' };
  readonly kits = signal<Record<Version, Kit> | null | undefined>(undefined);
  readonly entries = signal<Record<string, string>>({});
  readonly config = computed(() => JSON.stringify({
    bundler: 'Rsbuild',
    host: { name: 'angular_rsbuild_host', url: location.origin },
    remotes: Object.entries(exposes).map(([role, modules]) => ({
      name: 'angular_rsbuild_' + role,
      entry: this.entries()[role] ?? 'Loading',
      exposes: modules.map(name => './' + name),
    })),
  }, null, 2));

  readonly hero = this.view('catalog', import('angular_rsbuild_catalog/Hero'), 'Hero');
  readonly catalog = this.view('catalog', import('angular_rsbuild_catalog/Catalog'), 'Catalog');
  readonly campaign = this.view('catalog', import('angular_rsbuild_catalog/Campaign'), 'Campaign');
  readonly recommendations = this.view('product', import('angular_rsbuild_product/Recommendations'), 'Recommendations');
  readonly detail = this.view('product', import('angular_rsbuild_product/ProductDetail'), 'ProductDetail');
  readonly checkout = this.view('checkout', import('angular_rsbuild_checkout/Checkout'), 'Checkout');
  readonly account = this.view('account', import('angular_rsbuild_account/Account'), 'Account');
  readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('productDialog');

  constructor() {
    Promise.all([import('angular_rsbuild_design/v1'), import('angular_rsbuild_design/v2')])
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

  search() {
    document.querySelector<HTMLInputElement>('#products input')?.focus();
  }

  private record(role: string, entry: string) {
    this.entries.update(entries => ({ ...entries, [role]: entry }));
  }

  private view<N extends string>(
    region: Region,
    module: Promise<{ entry: string } & Record<N, Type<unknown>>>,
    name: N,
  ) {
    const view = signal<Type<unknown> | null | undefined>(undefined);
    module.then(remote => {
      this.record(region, remote.entry);
      view.set(remote[name]);
    }).catch(() => {
      this.record(region, 'Unavailable');
      view.set(null);
    });
    return view;
  }
}
