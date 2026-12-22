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
  const component: React.ComponentType<import('../../shared/contracts').CatalogProps>;
  export default component;
}
declare module 'rsbuild_catalog/Hero' {
  const component: React.ComponentType<import('../../shared/contracts').HeroProps>;
  export default component;
}
declare module 'rsbuild_catalog/Campaign' {
  const component: React.ComponentType<import('../../shared/contracts').CampaignProps>;
  export default component;
}
declare module 'rsbuild_product/ProductDetail' {
  const component: React.ComponentType<import('../../shared/contracts').DetailProps>;
  export default component;
}
declare module 'rsbuild_product/Recommendations' {
  const component: React.ComponentType<import('../../shared/contracts').RecommendationsProps>;
  export default component;
}
declare module 'rsbuild_checkout/Checkout' {
  const component: React.ComponentType<import('../../shared/contracts').CheckoutProps>;
  export default component;
}
declare module 'rsbuild_account/Account' {
  const component: React.ComponentType<import('../../shared/contracts').AccountProps>;
  export default component;
}
