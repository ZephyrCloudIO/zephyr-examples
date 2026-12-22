import { Component } from '@angular/core';
import { CartComponent } from '../../shared/cart.component';
import { products } from '../../shared/products';
import { CatalogComponent } from './catalog.component';

@Component({
  selector: 'app-root',
  imports: [CatalogComponent, CartComponent],
  template: `
    <main class="page">
      <header class="top">
        <h1>Catalog · Angular + Rsbuild</h1>
        <a class="pill" href="#cart">Cart <span class="count">{{ cart.count() }}</span></a>
      </header>
      <div class="body">
        <store-catalog id="products" [products]="products" [add]="cart.add" />
        <store-cart #cart id="cart" class="panel" />
      </div>
    </main>
  `,
})
export class AppComponent {
  readonly products = products;
}
