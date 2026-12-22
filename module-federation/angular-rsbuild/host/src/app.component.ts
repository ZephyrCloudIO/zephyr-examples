import { NgComponentOutlet } from '@angular/common';
import { Component, signal, type Type } from '@angular/core';
import { CartComponent } from '../../shared/cart.component';
import { campaign, products } from '../../shared/products';
import logo from '../../shared/zephyr.svg';

@Component({
  selector: 'app-root',
  imports: [CartComponent, NgComponentOutlet],
  templateUrl: './app.component.html',
})
export class AppComponent {
  readonly logo = logo;
  readonly products = products;
  readonly campaign = campaign;
  readonly hoodie = products[0]!;
  readonly portrait = products[2]!.looks[0]!;
  readonly shot = signal(this.hoodie.looks[0]!);
  readonly inspect = signal(false);
  readonly catalog = signal<Type<unknown> | null>(null);
  readonly failed = signal(false);

  constructor() {
    import('angular_rsbuild_remote/Catalog')
      .then(remote => this.catalog.set(remote.CatalogComponent))
      .catch(() => this.failed.set(true));
  }

  search() {
    document.querySelector<HTMLInputElement>('#products input')?.focus();
  }

  reload() {
    location.reload();
  }
}
