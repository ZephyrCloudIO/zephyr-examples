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
declare module 'nx_catalog/ProductDetail' {
  const component: React.ComponentType<import('@store/ui/contracts').DetailProps>;
  export default component;
}
declare module 'nx_catalog/Recommendations' {
  const component: React.ComponentType<import('@store/ui/contracts').RecommendationsProps>;
  export default component;
}
declare module 'nx_checkout/Checkout' {
  export const deployment: string;
  const component: React.ComponentType<import('@store/ui/contracts').CheckoutProps>;
  export default component;
}
