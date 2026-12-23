import { loadRemote } from '@module-federation/runtime';
import { Component } from '@angular/core';
import { STOREFRONT, Storefront, type StoreOptions } from 'zephyr-examples-storefront/angular';
import logo from 'zephyr-examples-storefront/assets/zephyr.svg';

async function load<T>(id: string) {
  const remote = await loadRemote<T>(id);
  if (!remote) throw new Error(`Cannot load ${id}`);
  return remote;
}

const options: StoreOptions = {
  bundler: 'Vite',
  prefix: 'angular_vite_',
  logo,
  source:
    'https://github.com/ZephyrCloudIO/zephyr-examples/tree/main/module-federation/angular-vite',
  load: {
    Hero: () => load('angular_vite_catalog/Hero'),
    Catalog: () => load('angular_vite_catalog/Catalog'),
    Campaign: () => load('angular_vite_catalog/Campaign'),
    Recommendations: () => load('angular_vite_product/Recommendations'),
    ProductDetail: () => load('angular_vite_product/ProductDetail'),
    Checkout: () => load('angular_vite_checkout/Checkout'),
    Account: () => load('angular_vite_account/Account'),
    v1: () => load('angular_vite_design/v1'),
    v2: () => load('angular_vite_design/v2'),
  },
};

@Component({
  selector: 'app-root',
  imports: [Storefront],
  providers: [{ provide: STOREFRONT, useValue: options }],
  template: '<store-front />',
})
export class AppComponent {}
