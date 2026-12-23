declare module 'router_catalog/Catalog' {
  const component: React.ComponentType<import('zephyr-examples-storefront/react').RecommendationsProps>;
  export default component;
}
declare module 'router_catalog/Hero' {
  const component: React.ComponentType<import('zephyr-examples-storefront/react').HeroProps>;
  export default component;
}
declare module 'router_catalog/Campaign' {
  export { Campaign as default } from 'zephyr-examples-storefront/react';
}
declare module 'router_product/ProductDetail' {
  export { ProductDetail as default } from 'zephyr-examples-storefront/react';
}
declare module 'router_product/Recommendations' {
  export { Recommendations as default } from 'zephyr-examples-storefront/react';
}
declare module 'router_checkout/Checkout' {
  export { Checkout as default } from 'zephyr-examples-storefront/react';
}
declare module 'router_account/Account' {
  export { Account as default } from 'zephyr-examples-storefront/react';
}
declare module 'router_design/v1' {
  const kit: import('zephyr-examples-storefront/react').Kit;
  export default kit;
}
declare module 'router_design/v2' {
  const kit: import('zephyr-examples-storefront/react').Kit;
  export default kit;
}
