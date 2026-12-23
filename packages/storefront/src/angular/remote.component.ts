import { NgComponentOutlet } from '@angular/common';
import { Component, input, type Type } from '@angular/core';
import type { Region } from './contracts.js';
import { StoreRegion } from './region.js';
import { inject } from '@angular/core';
import { STOREFRONT } from './options.js';

@Component({
  selector: 'section[storeRemote]',
  imports: [NgComponentOutlet],
  host: {
    class: 'remote',
    '[attr.data-region]': 'region()',
    '[attr.data-ds]': 'ui().version',
    '[style]': 'ui().tokens',
  },
  template: `
    <span class="tag"
      >{{ region() }} · {{ options.bundler }} · ds&#64;{{
        ui().version === 'v1' ? '1.4' : '2.0'
      }}</span
    >
    @if (storeRemote(); as view) {
      <ng-container *ngComponentOutlet="view; inputs: { store: store(), ui: ui() }" />
    } @else if (storeRemote() === null) {
      <div class="none" role="alert">
        The {{ region() }} remote is unavailable. <button (click)="reload()">Reload page</button>
      </div>
    } @else {
      <p role="status">Loading {{ region() }}…</p>
    }
  `,
})
export class RemoteComponent extends StoreRegion {
  readonly options = inject(STOREFRONT);
  readonly region = input.required<Region>();
  readonly storeRemote = input.required<Type<unknown> | null | undefined>();

  reload() {
    location.reload();
  }
}
