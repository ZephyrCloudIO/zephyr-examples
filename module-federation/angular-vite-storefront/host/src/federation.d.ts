declare module 'angular_vite_catalog/Hero' {
  import type { Type } from '@angular/core';
  export const Hero: Type<unknown>;
  export const entry: string;
}

declare module 'angular_vite_catalog/Catalog' {
  import type { Type } from '@angular/core';
  export const Catalog: Type<unknown>;
  export const entry: string;
}

declare module 'angular_vite_catalog/Campaign' {
  import type { Type } from '@angular/core';
  export const Campaign: Type<unknown>;
  export const entry: string;
}

declare module 'angular_vite_product/Recommendations' {
  import type { Type } from '@angular/core';
  export const Recommendations: Type<unknown>;
  export const entry: string;
}

declare module 'angular_vite_product/ProductDetail' {
  import type { Type } from '@angular/core';
  export const ProductDetail: Type<unknown>;
  export const entry: string;
}

declare module 'angular_vite_account/Account' {
  import type { Type } from '@angular/core';
  export const Account: Type<unknown>;
  export const entry: string;
}

declare module 'angular_vite_checkout/Checkout' {
  import type { Type } from '@angular/core';
  export const Checkout: Type<unknown>;
  export const entry: string;
}

declare module 'angular_vite_design/*' {
  export const kit: import('zephyr-examples-storefront/angular').Kit;
  export const entry: string;
}
