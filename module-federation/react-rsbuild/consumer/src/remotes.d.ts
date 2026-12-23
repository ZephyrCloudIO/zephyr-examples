/// <reference types="@rsbuild/core/types" />

declare module 'rsbuild_emerald/design' {
  const kit: import('../../shared/contracts').Kit;
  export default kit;
}

declare module 'rsbuild_aurora/design' {
  const kit: import('../../shared/contracts').Kit;
  export default kit;
}

declare module 'rsbuild_catalog/Catalog' {
  export { Catalog as default } from 'zephyr-examples-storefront/react';
}
declare module 'rsbuild_catalog/Hero' {
  export { Hero as default } from 'zephyr-examples-storefront/react';
}
declare module 'rsbuild_catalog/Campaign' {
  export { Campaign as default } from 'zephyr-examples-storefront/react';
}
declare module 'rsbuild_product/ProductDetail' {
  export { ProductDetail as default } from 'zephyr-examples-storefront/react';
}
declare module 'rsbuild_product/Recommendations' {
  export { Recommendations as default } from 'zephyr-examples-storefront/react';
}
declare module 'rsbuild_checkout/Checkout' {
  export { Checkout as default } from 'zephyr-examples-storefront/react';
}
declare module 'rsbuild_account/Account' {
  export { Account as default } from 'zephyr-examples-storefront/react';
}
