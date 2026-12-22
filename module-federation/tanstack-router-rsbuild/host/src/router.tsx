import { lazy } from 'react';
import { lazyRouteComponent } from '@tanstack/react-router';
import { createStoreRouter } from '../../shared/router';

export const router = createStoreRouter({
  ProductList: lazyRouteComponent(() => import('catalog/ProductList')),
  ProductDetail: lazy(() => import('catalog/ProductDetail')),
  Checkout: lazy(() => import('checkout/Checkout')),
});
