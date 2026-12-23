declare module 'remote_catalog/Catalog' {
  export { Catalog as default } from 'zephyr-examples-storefront/react';
}
declare module 'remote_catalog/Hero' {
  export const deployment: string;
  export { Hero as default } from 'zephyr-examples-storefront/react';
}
declare module 'remote_catalog/Campaign' {
  export { Campaign as default } from 'zephyr-examples-storefront/react';
}
declare module 'remote_product/ProductDetail' {
  export { ProductDetail as default } from 'zephyr-examples-storefront/react';
}
declare module 'remote_product/Recommendations' {
  export const deployment: string;
  export { Recommendations as default } from 'zephyr-examples-storefront/react';
}
declare module 'remote_checkout/Checkout' {
  export const deployment: string;
  export { Checkout as default } from 'zephyr-examples-storefront/react';
}
declare module 'remote_account/Account' {
  export const deployment: string;
  export { Account as default } from 'zephyr-examples-storefront/react';
}
declare module 'remote_design/v1' {
  export const deployment: string;
  const kit: import('zephyr-examples-storefront/react').Kit;
  export default kit;
}
declare module 'remote_design/v2' {
  const kit: import('zephyr-examples-storefront/react').Kit;
  export default kit;
}
