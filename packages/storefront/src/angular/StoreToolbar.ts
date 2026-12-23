import { Component, input, output } from '@angular/core';
import { modes, type DesignMode } from '../state.js';
import { regions } from './contracts.js';
import type { Store } from './store.js';

@Component({
  selector: 'store-toolbar',
  standalone: true,
  host: { style: 'display: contents' },
  template: `
    <div class="top">
      <a class="logo" href="#top"><span><img [src]="logo()" alt="" /></span>Zephyr Store</a>
      <nav aria-label="Main">
        <a href="#products">Shop</a>
        <a href="#campaign">Lookbook</a>
        <a href="#account">Account</a>
      </nav>
      <button class="pill find" [disabled]="!searchEnabled()" (click)="search.emit()">
        <svg class="i" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" />
        </svg>
        Search gear
      </button>
      <a class="pill" href="#cart">
        <svg class="i" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0" />
        </svg>
        Cart <span class="count">{{ store().count() }}</span>
      </a>
      <button class="pill switch" [attr.aria-pressed]="store().inspect()" (click)="store().inspect.set(!store().inspect())">
        Boundaries <i></i>
      </button>
      <div class="pill ds" role="group" aria-label="Design system version">
        DS
        @for (mode of modes; track mode) {
          <button [disabled]="disabled()" [attr.data-set]="mode" [attr.aria-pressed]="store().mode() === mode"
            (click)="store().mode.set(mode)">{{ labels[mode] }}</button>
        }
      </div>
      <button class="pill" (click)="config.emit()">Inspect Config</button>
    </div>
    <div class="inspectbar">
      <b>Boundary Inspector on</b>
      <span data-region="host">host</span>
      @for (region of regions; track region) {
        <span [attr.data-region]="region">{{ region }}</span>
      }
    </div>
  `,
})
export class StoreToolbar {
  readonly store = input.required<Store>();
  readonly logo = input.required<string>();
  readonly searchEnabled = input(true);
  readonly disabled = input(false);
  readonly config = output<void>();
  readonly search = output<void>();
  readonly regions = regions;
  readonly modes = Object.keys(modes) as DesignMode[];
  readonly labels = modes;
}
