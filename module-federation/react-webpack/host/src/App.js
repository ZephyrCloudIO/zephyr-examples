import { lazy } from 'react';
import { Storefront } from 'zephyr-examples-storefront/react';
import { products, campaign } from 'zephyr-examples-storefront/catalog';
import logo from 'zephyr-examples-storefront/assets/zephyr.svg';
import { Config } from './Config';

const Hero = lazy(() => import('webpack_store_catalog/Hero'));
const Catalog = lazy(() => import('webpack_store_catalog/Catalog'));
const Campaign = lazy(() => import('webpack_store_catalog/Campaign'));
const ProductDetail = lazy(() => import('webpack_store_product/ProductDetail'));
const Recommendations = lazy(() => import('webpack_store_product/Recommendations'));
const Checkout = lazy(() => import('webpack_store_checkout/Checkout'));
const Account = lazy(() => import('webpack_store_account/Account'));

const providers = {
  v1: () => import('webpack_store_design/v1'),
  v2: () => import('webpack_store_design/v2'),
};

export default function App() {
  return (
    <Storefront
      views={{ Hero, Catalog, Campaign, ProductDetail, Recommendations, Checkout, Account }}
      providers={providers}
      products={products}
      campaign={campaign}
      logo={logo}
      bundler="Webpack"
      source="https://github.com/ZephyrCloudIO/zephyr-examples/tree/main/module-federation/react-webpack"
      inspector={<Config />}
      cartKey="zephyr-store:webpack:cart"
    />
  );
}
