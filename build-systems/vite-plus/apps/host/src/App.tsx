import { lazy } from "react";
import { Storefront } from "zephyr-examples-storefront/react";
import { products, campaign } from "zephyr-examples-storefront/catalog";
import logo from "zephyr-examples-storefront/assets/zephyr.svg";
import { Config } from "./Config";
import { loadRemote } from "@module-federation/runtime";
import type * as Store from "zephyr-examples-storefront/react";

async function load<T>(id: string) {
  const remote = await loadRemote<{ default: T }>(id);
  if (!remote) throw new Error(`Cannot load ${id}`);
  return remote;
}

const Hero = lazy(() => load<typeof Store.Hero>("vite_plus_catalog/Hero"));
const Catalog = lazy(() => load<typeof Store.Catalog>("vite_plus_catalog/Catalog"));
const Campaign = lazy(() => load<typeof Store.Campaign>("vite_plus_catalog/Campaign"));
const ProductDetail = lazy(() =>
  load<typeof Store.ProductDetail>("vite_plus_product/ProductDetail"),
);
const Recommendations = lazy(() =>
  load<typeof Store.Recommendations>("vite_plus_product/Recommendations"),
);
const Checkout = lazy(() => load<typeof Store.Checkout>("vite_plus_checkout/Checkout"));
const Account = lazy(() => load<typeof Store.Account>("vite_plus_account/Account"));

const providers = {
  v1: () => load<Store.Kit>("vite_plus_design/v1"),
  v2: () => load<Store.Kit>("vite_plus_design/v2"),
};

export default function App() {
  return (
    <Storefront
      views={{ Hero, Catalog, Campaign, ProductDetail, Recommendations, Checkout, Account }}
      providers={providers}
      products={products}
      campaign={campaign}
      logo={logo}
      bundler="Vite"
      source="https://github.com/ZephyrCloudIO/zephyr-examples/tree/main/build-systems/vite-plus"
      inspector={<Config />}
    />
  );
}
