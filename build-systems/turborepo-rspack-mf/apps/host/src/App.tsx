import { v1 as fallback, type Kit } from '@repo/ui/tokens';
import { lazy, useEffect, useState } from 'react';
import logo from 'zephyr-examples-storefront/assets/zephyr.svg';
import { campaign, products } from 'zephyr-examples-storefront/catalog';
import {
  type DesignMode,
  Dialog,
  type Product,
  type Region,
  StoreLogo,
  StoreToolbar,
  useCart,
  useChannels,
  type Version,
} from 'zephyr-examples-storefront/react';
import { Config } from './Config';
import { InspectProject, Remote, Tag } from './Remote';

const Hero = lazy(() => import('remote_catalog/Hero'));
const Catalog = lazy(() => import('remote_catalog/Catalog'));
const Campaign = lazy(() => import('remote_catalog/Campaign'));
const ProductDetail = lazy(() => import('remote_product/ProductDetail'));
const Recommendations = lazy(() => import('remote_product/Recommendations'));
const Checkout = lazy(() => import('remote_checkout/Checkout'));
const Account = lazy(() => import('remote_account/Account'));

const recommended = [products[1], products[3], products[4], products[5]];

function selectedProduct() {
  const sku = new URLSearchParams(location.search).get('product');
  return products.find((item) => item.sku === sku);
}

export default function App() {
  const [inspect, setInspect] = useState(false);
  const [config, setConfig] = useState<Region | 'host'>();
  const [mode, setMode] = useState<DesignMode>('v1');
  const [selected, select] = useState(selectedProduct);
  useEffect(() => {
    const sync = () => select(selectedProduct());
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);
  function setSelected(item?: Product) {
    const url = new URL(location.href);
    if (item) url.searchParams.set('product', item.sku);
    else url.searchParams.delete('product');
    if (item) history.pushState(null, '', url);
    else history.replaceState(null, '', url);
    select(item);
  }
  const [category, setCategory] = useState('');
  const [kits, setKits] = useState<Record<Version, Kit> | null>();
  const cart = useCart(products);
  const { channels, release } = useChannels();

  useEffect(() => {
    Promise.all([import('remote_design/v1'), import('remote_design/v2')])
      .then(([v1, v2]) => setKits({ v1: v1.default, v2: v2.default }))
      .catch(() => setKits(null));
  }, []);
  function kit(region?: Region) {
    const version =
      mode === 'split' ? (region && channels[region] !== 'Production' ? 'v2' : 'v1') : mode;
    return kits?.[version] ?? fallback;
  }
  const host = kit();
  const catalog = kit('catalog'),
    product = kit('product'),
    checkout = kit('checkout'),
    account = kit('account');
  function compose() {
    setInspect(true);
    if (kits) setMode('split');
  }
  return (
    <div
      className="page"
      id="top"
      data-inspect={inspect ? '' : undefined}
      data-ds={host.version}
      style={host.tokens}
    >
      <InspectProject value={setConfig}>
        <header className="remote flush" data-region="host">
          <Tag name="host" version={host.version} />
          <StoreToolbar
            logo={<StoreLogo src={logo} />}
            count={cart.count}
            inspect={inspect}
            onInspect={setInspect}
            mode={mode}
            onMode={setMode}
            onConfig={() => setConfig('host')}
            disabled={!kits}
          />
          {kits === null && (
            <p className="none" role="alert">
              Design system unavailable. Using built-in v1.4 styles.
            </p>
          )}
        </header>

        <Remote name="catalog" className="hero flush" ui={catalog}>
          <Hero product={products[0]} compose={compose} ui={catalog} />
        </Remote>
        <div className="body">
          <main className="main">
            <Remote name="catalog" id="products" ui={catalog}>
              <Catalog
                products={products}
                open={setSelected}
                category={category}
                setCategory={setCategory}
                ui={catalog}
              />
            </Remote>
            <Remote name="product" className="recs" ui={product}>
              <Recommendations products={recommended} open={setSelected} ui={product} />
            </Remote>
          </main>
          <aside className="rail">
            <Remote name="checkout" id="cart" className="panel" ui={checkout}>
              <Checkout {...cart} ui={checkout} />
            </Remote>
            <Remote name="account" id="account" className="panel" ui={account}>
              <Account
                channels={channels}
                ui={account}
                release={(name, channel) => {
                  release(name, channel);
                  if (kits) setMode('split');
                }}
              />
            </Remote>
          </aside>
        </div>
        <Remote name="catalog" id="campaign" className="campaign" ui={catalog}>
          <Campaign group={campaign} portrait={products[2].looks[0]} />
        </Remote>
        <footer className="remote flush" data-region="host">
          <Tag name="host" version={host.version} />
          <div className="cols">
            <div>
              <StoreLogo src={logo} />
              <p>NEVER LOCALHOST · Drop 04</p>
            </div>
            <div>
              <h3>Shop</h3>
              {['Apparel', 'Desk Hardware', 'Accessories'].map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => {
                    setCategory(item);
                    document.getElementById('products')?.scrollIntoView();
                  }}
                >
                  {item}
                </button>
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
              <button type="button" onClick={compose}>
                Boundary inspector
              </button>
              <a href="#account">Release channels</a>
              <a href="https://github.com/ZephyrCloudIO/zephyr-examples/tree/main/build-systems/turborepo-rspack-mf">
                View source
              </a>
            </div>
          </div>
        </footer>

        {config && <Config first={config} close={() => setConfig(undefined)} />}
        {selected && (
          <Dialog title={selected.name} close={() => setSelected(undefined)}>
            <Remote name="product" ui={product}>
              <ProductDetail
                product={selected}
                ui={product}
                add={(item, option) => {
                  cart.add(item, option);
                  setSelected(undefined);
                  document.getElementById('cart')?.scrollIntoView({ block: 'nearest' });
                }}
              />
            </Remote>
          </Dialog>
        )}
      </InspectProject>
    </div>
  );
}
