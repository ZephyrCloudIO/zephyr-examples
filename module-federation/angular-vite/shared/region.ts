import { Directive, input } from '@angular/core';
import type { Kit } from './contracts';
import type { Store } from './store';

@Directive()
export abstract class StoreRegion {
  readonly store = input.required<Store>();
  readonly ui = input.required<Kit>();
}
