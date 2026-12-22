declare module 'turbo_catalog/Catalog' {
  const component: React.ComponentType<import('@repo/ui/contracts').CatalogProps>;
  export default component;
}
declare module 'turbo_catalog/Hero' {
  export const deployment: string;
  const component: React.ComponentType<import('@repo/ui/contracts').HeroProps>;
  export default component;
}
declare module 'turbo_catalog/Campaign' {
  const component: React.ComponentType<import('@repo/ui/contracts').CampaignProps>;
  export default component;
}
declare module 'turbo_product/ProductDetail' {
  const component: React.ComponentType<import('@repo/ui/contracts').DetailProps>;
  export default component;
}
declare module 'turbo_product/Recommendations' {
  export const deployment: string;
  const component: React.ComponentType<import('@repo/ui/contracts').RecommendationsProps>;
  export default component;
}
declare module 'turbo_checkout/Checkout' {
  export const deployment: string;
  const component: React.ComponentType<import('@repo/ui/contracts').CheckoutProps>;
  export default component;
}
declare module 'turbo_account/Account' {
  export const deployment: string;
  const component: React.ComponentType<import('@repo/ui/contracts').AccountProps>;
  export default component;
}
declare module 'turbo_design/v1' {
  export const deployment: string;
  const kit: import('@repo/ui/contracts').Kit;
  export default kit;
}
declare module 'turbo_design/v2' {
  const kit: import('@repo/ui/contracts').Kit;
  export default kit;
}
