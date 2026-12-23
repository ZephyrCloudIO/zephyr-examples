declare module 'angular_vite_catalog/Hero' {
  export { Hero } from 'zephyr-examples-storefront/angular';
  export const entry: string;
}

declare module 'angular_vite_catalog/Catalog' {
  export { Catalog } from 'zephyr-examples-storefront/angular';
  export const entry: string;
}

declare module 'angular_vite_catalog/Campaign' {
  export { Campaign } from 'zephyr-examples-storefront/angular';
  export const entry: string;
}

declare module 'angular_vite_product/Recommendations' {
  export { Recommendations } from 'zephyr-examples-storefront/angular';
  export const entry: string;
}

declare module 'angular_vite_product/ProductDetail' {
  export { ProductDetail } from 'zephyr-examples-storefront/angular';
  export const entry: string;
}

declare module 'angular_vite_account/Account' {
  export { Account } from 'zephyr-examples-storefront/angular';
  export const entry: string;
}

declare module 'angular_vite_checkout/Checkout' {
  export { Checkout } from 'zephyr-examples-storefront/angular';
  export const entry: string;
}

declare module 'angular_vite_design/*' {
  export const kit: import('zephyr-examples-storefront/angular').Kit;
  export const entry: string;
}
