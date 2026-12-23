declare module 'angular_rsbuild_catalog/Hero' {
  export { Hero } from 'zephyr-examples-storefront/angular';
  export const entry: string;
}

declare module 'angular_rsbuild_catalog/Catalog' {
  export function focusSearch(region: HTMLElement): void;
  export { Catalog } from 'zephyr-examples-storefront/angular';
  export const entry: string;
}

declare module 'angular_rsbuild_catalog/Campaign' {
  export { Campaign } from 'zephyr-examples-storefront/angular';
  export const entry: string;
}

declare module 'angular_rsbuild_product/Recommendations' {
  export { Recommendations } from 'zephyr-examples-storefront/angular';
  export const entry: string;
}

declare module 'angular_rsbuild_product/ProductDetail' {
  export { ProductDetail } from 'zephyr-examples-storefront/angular';
  export const entry: string;
}

declare module 'angular_rsbuild_account/Account' {
  export { Account } from 'zephyr-examples-storefront/angular';
  export const entry: string;
}

declare module 'angular_rsbuild_checkout/Checkout' {
  export { Checkout } from 'zephyr-examples-storefront/angular';
  export const entry: string;
}

declare module 'angular_rsbuild_design/*' {
  export const kit: import('zephyr-examples-storefront/angular').Kit;
  export const entry: string;
}

declare module '*.svg' {
  const url: string;
  export default url;
}
