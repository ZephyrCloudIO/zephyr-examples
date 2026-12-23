import { lazy } from 'react';
import { Storefront } from 'zephyr-examples-storefront/react';
import { render } from '../../shared/standalone';
import { products, campaign } from 'zephyr-examples-storefront/catalog';
import logo from 'zephyr-examples-storefront/assets/zephyr.svg';
import { Config } from './Config';

const Hero = lazy(() => import('rsbuild_catalog/Hero'));
const Catalog = lazy(() => import('rsbuild_catalog/Catalog'));
const Campaign = lazy(() => import('rsbuild_catalog/Campaign'));
const ProductDetail = lazy(() => import('rsbuild_product/ProductDetail'));
const Recommendations = lazy(() => import('rsbuild_product/Recommendations'));
const Checkout = lazy(() => import('rsbuild_checkout/Checkout'));
const Account = lazy(() => import('rsbuild_account/Account'));

const providers = {
  v1: () => import('rsbuild_emerald/design'),
  v2: () => import('rsbuild_aurora/design'),
};

function App() {
  return (
    <Storefront
      views={{ Hero, Catalog, Campaign, ProductDetail, Recommendations, Checkout, Account }}
      providers={providers}
      products={products}
      campaign={campaign}
      logo={logo}
      bundler="Rsbuild"
      source="https://github.com/ZephyrCloudIO/zephyr-examples/tree/main/module-federation/react-rsbuild"
      inspector={<Config />}
      lazyAurora
    />
  );
}

render(<App />);
