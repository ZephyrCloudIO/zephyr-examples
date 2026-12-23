import type { Type } from '@angular/core';
import type { Version } from '../types.js';
export type * from '../types.js';

export const regions = ['catalog', 'product', 'checkout', 'account'] as const;
export interface Kit {
  version: Version;
  tokens: Record<string, string>;
  Card: Type<unknown>;
  Button: Type<unknown>;
}
