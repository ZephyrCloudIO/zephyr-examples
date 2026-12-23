import { Directive, input } from '@angular/core';
import type { Kit } from './contracts.js';
import type { Store } from './store.js';

@Directive()
export abstract class StoreRegion {
  readonly store = input.required<Store>();
  readonly ui = input.required<Kit>();
}
