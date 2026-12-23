import { lazy } from 'react';
import logo from 'zephyr-examples-storefront/assets/zephyr.svg';
import { campaign, products } from 'zephyr-examples-storefront/catalog';
import { Storefront } from 'zephyr-examples-storefront/react';
import { Config } from './Config';

const Hero = lazy(() => import('remote_catalog/Hero'));
const Catalog = lazy(() => import('remote_catalog/Catalog'));
const Campaign = lazy(() => import('remote_catalog/Campaign'));
const ProductDetail = lazy(() => import('remote_product/ProductDetail'));
const Recommendations = lazy(() => import('remote_product/Recommendations'));
const Checkout = lazy(() => import('remote_checkout/Checkout'));
const Account = lazy(() => import('remote_account/Account'));

const providers = {
  v1: () => import('remote_design/v1'),
  v2: () => import('remote_design/v2'),
};

export default function App() {
  return (
    <Storefront
      views={{ Hero, Catalog, Campaign, ProductDetail, Recommendations, Checkout, Account }}
      providers={providers}
      products={products}
      campaign={campaign}
      logo={logo}
      bundler="Rspack"
      source="https://github.com/ZephyrCloudIO/zephyr-examples/tree/main/build-systems/turborepo-rspack-mf"
      inspector={(first, close) => <Config first={first} close={close} />}
      productHistory
    />
  );
}
