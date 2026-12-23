import { lazy, useEffect, useState } from "react";
import {
  Button,
  Card,
  Dialog,
  StoreToolbar,
  useChannels,
  type DesignMode,
  StoreLogo,
  useCart,
  type Kit,
  type Product,
  type Region,
  type Version,
} from "zephyr-examples-storefront/react";
import { products, campaign } from "zephyr-examples-storefront/catalog";
import logo from "zephyr-examples-storefront/assets/zephyr.svg";
import { Config } from "./Config";
import { loadRemote } from "@module-federation/runtime";
import type * as Store from "zephyr-examples-storefront/react";
import { Remote, Tag } from "./Remote";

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

const defaultKit: Kit = { version: "v1", Button, Card };
const recommended = [products[1], products[3], products[4], products[5]];

export default function App() {
  const [inspect, setInspect] = useState(false);
  const [config, setConfig] = useState(false);
  const [mode, setMode] = useState<DesignMode>("v1");
  const [selected, setSelected] = useState<Product>();
  const [category, setCategory] = useState("");
  const [kits, setKits] = useState<Record<Version, Kit> | null>();
  const cart = useCart(products);
  const { channels, release } = useChannels();

  useEffect(() => {
    Promise.all([load<Kit>("vite_plus_design/v1"), load<Kit>("vite_plus_design/v2")])
      .then(([v1, v2]) => setKits({ v1: v1.default, v2: v2.default }))
      .catch(() => setKits(null));
  }, []);
  function kit(region?: Region) {
    const version =
      mode === "split" ? (region && channels[region] !== "Production" ? "v2" : "v1") : mode;
    return kits?.[version] ?? defaultKit;
  }
  const host = kit().version;
  const catalog = kit("catalog"),
    product = kit("product"),
    checkout = kit("checkout"),
    account = kit("account");
  function compose() {
    setInspect(true);
    setMode("split");
  }
  return (
    <div className="page" id="top" data-inspect={inspect ? "" : undefined} data-ds={host}>
      <header className="remote flush" data-region="host">
        <Tag name="host" version={host} />
        <StoreToolbar
          logo={<StoreLogo src={logo} />}
          count={cart.count}
          inspect={inspect}
          onInspect={setInspect}
          mode={mode}
          onMode={setMode}
          onConfig={() => setConfig(true)}
          disabled={!kits}
        />
        {kits === null && (
          <p className="none" role="alert">
            Design system unavailable. Using built-in v1.4 styles.
          </p>
        )}
      </header>

      <Remote name="catalog" className="hero flush" version={catalog.version}>
        <Hero product={products[0]} compose={compose} ui={catalog} />
      </Remote>
      <div className="body">
        <main className="main">
          <Remote name="catalog" id="products" version={catalog.version}>
            <Catalog
              products={products}
              open={setSelected}
              category={category}
              setCategory={setCategory}
              ui={catalog}
            />
          </Remote>
          <Remote name="product" className="recs" version={product.version}>
            <Recommendations products={recommended} open={setSelected} ui={product} />
          </Remote>
        </main>
        <aside className="rail">
          <Remote name="checkout" id="cart" className="panel" version={checkout.version}>
            <Checkout {...cart} ui={checkout} />
          </Remote>
          <Remote name="account" id="account" className="panel" version={account.version}>
            <Account
              channels={channels}
              ui={account}
              release={(name, channel) => {
                release(name, channel);
                setMode("split");
              }}
            />
          </Remote>
        </aside>
      </div>
      <Remote name="catalog" id="campaign" className="campaign" version={catalog.version}>
        <Campaign group={campaign} portrait={products[2].looks[0]} />
      </Remote>
      <footer className="remote flush" data-region="host">
        <Tag name="host" version={host} />
        <div className="cols">
          <div>
            <StoreLogo src={logo} />
            <p>NEVER LOCALHOST · Drop 04</p>
          </div>
          <div>
            <h3>Shop</h3>
            {["Apparel", "Desk Hardware", "Accessories"].map((item) => (
              <a href="#products" key={item} onClick={() => setCategory(item)}>
                {item}
              </a>
            ))}
          </div>
          <div>
            <h3>Collection</h3>
            <a href="#campaign">Lookbook</a>
            <a href="#cart">Your cart</a>
            <a href="#account">Account</a>
          </div>
          <div>
            <h3>Federation</h3>
            <a href="#top" onClick={compose}>
              Boundary inspector
            </a>
            <a href="#account">Release channels</a>
            <a href="https://github.com/ZephyrCloudIO/zephyr-examples/tree/main/build-systems/vite-plus">
              View source
            </a>
          </div>
        </div>
      </footer>

      {config && (
        <Dialog title="Federation config" close={() => setConfig(false)}>
          <Config />
          <p>
            Split uses v1.4 for Production and v2.0 for Canary and Preview. Manage these demo
            channels under Account.
          </p>
        </Dialog>
      )}
      {selected && (
        <Dialog title={selected.name} close={() => setSelected(undefined)}>
          <Remote name="product" version={product.version}>
            <ProductDetail
              product={selected}
              ui={product}
              add={(item, option) => {
                cart.add(item, option);
                setSelected(undefined);
                document.getElementById("cart")?.scrollIntoView({ block: "nearest" });
              }}
            />
          </Remote>
        </Dialog>
      )}
    </div>
  );
}
