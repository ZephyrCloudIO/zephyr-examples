import { mount } from '../../shared/mount';
import { lazy } from 'react';
import { createStoreRouter } from '../../shared/router';
import App, { Catalog, Checkout } from './App';

// The layout keeps the landing page mounted behind product dialogs.
const router = createStoreRouter({
  Layout: App,
  Home: () => null,
  Catalog,
  ProductDetail: lazy(() => import('router_product/ProductDetail')),
  Checkout,
});

mount(router);
