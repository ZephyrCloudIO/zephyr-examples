import { NgComponentOutlet } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { StoreRegion } from '../../shared/region';
export { entry } from '../../shared/entry';

@Component({
  selector: 'store-hero',
  imports: [NgComponentOutlet],
  template: `
    <img class="photo" [src]="shot().src" [alt]="shot().alt" [style.object-position]="shot().objectPosition" />
    <div class="copy">
      <h1 class="display">Never<br />Localhost</h1>
      <div class="name">{{ hoodie().name }} <span>{{ "$" + hoodie().price }}</span> <small>{{ hoodie().badge }}</small></div>
      <p>{{ hoodie().description }}</p>
      <div class="acts">
        <a class="btn main" href="#products">Shop the Drop</a>
        <ng-container *ngComponentOutlet="ui().Button; inputs: {
          label: 'See How Remotes Compose', action: store().compose
        }" />
      </div>
    </div>
    <div class="views" role="group" aria-label="Edge Hoodie view">
      @for (look of hoodie().looks; track look.src) {
        <button [attr.aria-pressed]="$index === view()" (click)="view.set($index)">
          <img [src]="look.src" alt="" />{{ $first ? 'Front' : 'Back' }}
        </button>
      }
    </div>
  `,
})
export class Hero extends StoreRegion {
  readonly hoodie = computed(() => this.store().products[0]!);
  readonly view = signal(0);
  readonly shot = computed(() => this.hoodie().looks[this.view()]!);
}
