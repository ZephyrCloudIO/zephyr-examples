declare module 'nx_catalog/Catalog' {
  const component: React.ComponentType<import('@store/ui/contracts').CatalogProps>;
  export default component;
}
declare module 'nx_catalog/Hero' {
  export const deployment: string;
  const component: React.ComponentType<import('@store/ui/contracts').HeroProps>;
  export default component;
}
declare module 'nx_catalog/Campaign' {
  const component: React.ComponentType<import('@store/ui/contracts').CampaignProps>;
  export default component;
}
declare module 'nx_product/ProductDetail' {
  const component: React.ComponentType<import('@store/ui/contracts').DetailProps>;
  export default component;
}
declare module 'nx_product/Recommendations' {
  export const deployment: string;
  const component: React.ComponentType<import('@store/ui/contracts').RecommendationsProps>;
  export default component;
}
declare module 'nx_checkout/Checkout' {
  export const deployment: string;
  const component: React.ComponentType<import('@store/ui/contracts').CheckoutProps>;
  export default component;
}
declare module 'nx_account/Account' {
  export const deployment: string;
  const component: React.ComponentType<import('@store/ui/contracts').AccountProps>;
  export default component;
}
declare module 'nx_design/v1' {
  export const deployment: string;
  const kit: import('@store/ui/contracts').Kit;
  export default kit;
}
declare module 'nx_design/v2' {
  const kit: import('@store/ui/contracts').Kit;
  export default kit;
}
