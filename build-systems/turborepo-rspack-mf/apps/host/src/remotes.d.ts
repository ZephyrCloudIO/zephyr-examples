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
declare module 'turbo_catalog/ProductDetail' {
  const component: React.ComponentType<import('@repo/ui/contracts').DetailProps>;
  export default component;
}
declare module 'turbo_catalog/Recommendations' {
  const component: React.ComponentType<import('@repo/ui/contracts').RecommendationsProps>;
  export default component;
}
declare module 'turbo_checkout/Checkout' {
  export const deployment: string;
  const component: React.ComponentType<import('@repo/ui/contracts').CheckoutProps>;
  export default component;
}
