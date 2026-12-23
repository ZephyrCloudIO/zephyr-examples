import { Component } from '@angular/core';
import { STOREFRONT, Storefront, type StoreOptions } from 'zephyr-examples-storefront/angular';
import logo from 'zephyr-examples-storefront/assets/zephyr.svg';

const options: StoreOptions = {
  bundler: 'Rsbuild',
  prefix: 'angular_rsbuild_',
  logo,
  source:
    'https://github.com/ZephyrCloudIO/zephyr-examples/tree/main/module-federation/angular-rsbuild',
  load: {
    Hero: () => import('angular_rsbuild_catalog/Hero'),
    Catalog: () => import('angular_rsbuild_catalog/Catalog'),
    Campaign: () => import('angular_rsbuild_catalog/Campaign'),
    Recommendations: () => import('angular_rsbuild_product/Recommendations'),
    ProductDetail: () => import('angular_rsbuild_product/ProductDetail'),
    Checkout: () => import('angular_rsbuild_checkout/Checkout'),
    Account: () => import('angular_rsbuild_account/Account'),
    v1: () => import('angular_rsbuild_design/v1'),
    v2: () => import('angular_rsbuild_design/v2'),
  },
};

@Component({
  selector: 'app-root',
  imports: [Storefront],
  providers: [{ provide: STOREFRONT, useValue: options }],
  template: '<store-front />',
})
export class AppComponent {}
