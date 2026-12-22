declare module 'remote_catalog/Catalog' {
  const component: React.ComponentType<import('@repo/ui/contracts').CatalogProps>;
  export default component;
}
declare module 'remote_catalog/Hero' {
  export const deployment: string;
  const component: React.ComponentType<import('@repo/ui/contracts').HeroProps>;
  export default component;
}
declare module 'remote_catalog/Campaign' {
  const component: React.ComponentType<import('@repo/ui/contracts').CampaignProps>;
  export default component;
}
declare module 'remote_product/ProductDetail' {
  const component: React.ComponentType<import('@repo/ui/contracts').DetailProps>;
  export default component;
}
declare module 'remote_product/Recommendations' {
  export const deployment: string;
  const component: React.ComponentType<import('@repo/ui/contracts').RecommendationsProps>;
  export default component;
}
declare module 'remote_checkout/Checkout' {
  export const deployment: string;
  const component: React.ComponentType<import('@repo/ui/contracts').CheckoutProps>;
  export default component;
}
declare module 'remote_account/Account' {
  export const deployment: string;
  const component: React.ComponentType<import('@repo/ui/contracts').AccountProps>;
  export default component;
}
declare module 'remote_design/v1' {
  export const deployment: string;
  const kit: import('@repo/ui/contracts').Kit;
  export default kit;
}
declare module 'remote_design/v2' {
  const kit: import('@repo/ui/contracts').Kit;
  export default kit;
}
