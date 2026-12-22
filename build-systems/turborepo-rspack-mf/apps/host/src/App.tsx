import { useCart } from '@repo/ui/cart';
import { useChannels } from '@repo/ui/channels';
import { Button, Card, Dialog, SearchIcon } from '@repo/ui/components';
import type { Kit, Product, Region, Version } from '@repo/ui/contracts';
import { campaign, products } from '@repo/ui/products';
import { emerald } from '@repo/ui/tokens';
import logo from '@repo/ui/zephyr.svg';
import { lazy, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Config } from './Config';
import { InspectProject, Remote, Tag } from './Remote';

const Hero = lazy(() => import('turbo_catalog/Hero'));
const Catalog = lazy(() => import('turbo_catalog/Catalog'));
const Campaign = lazy(() => import('turbo_catalog/Campaign'));
const ProductDetail = lazy(() => import('turbo_product/ProductDetail'));
const Recommendations = lazy(() => import('turbo_product/Recommendations'));
const Checkout = lazy(() => import('turbo_checkout/Checkout'));
const Account = lazy(() => import('turbo_account/Account'));

const modes = { v1: 'v1.4', split: 'Split', v2: 'v2.0' };
const fallback: Kit = { version: 'v1', tokens: emerald, Button, Card };
const recommended = [products[1], products[3], products[4], products[5]];

function Logo() {
  return (
    <a className="logo" href="#top">
      <span>
        <img src={logo} alt="" />
      </span>
      Zephyr Store
    </a>
  );
}

export default function App() {
  const [inspect, setInspect] = useState(false);
  const [config, setConfig] = useState<Region | 'host'>();
  const [mode, setMode] = useState<keyof typeof modes>('v1');
  const [params, setParams] = useSearchParams();
  const selected = products.find((item) => item.sku === params.get('product'));
  function setSelected(item?: Product) {
    const next = new URLSearchParams(params);
    if (item) next.set('product', item.sku);
    else next.delete('product');
    setParams(next, { replace: !item });
  }
  const [category, setCategory] = useState('');
  const [kits, setKits] = useState<Record<Version, Kit> | null>();
  const cart = useCart();
  const { channels, release } = useChannels();

  useEffect(() => {
    Promise.all([import('turbo_design/v1'), import('turbo_design/v2')])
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
          <div className="top">
            <Logo />
            <nav aria-label="Main">
              <a href="#products">Shop</a>
              <a href="#campaign">Lookbook</a>
              <a href="#account">Account</a>
            </nav>
            <button
              type="button"
              className="pill find"
              onClick={() => document.querySelector<HTMLInputElement>('#products input')?.focus()}
            >
              <SearchIcon />
              Search gear
            </button>
            <a className="pill" href="#cart">
              <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0" />
              </svg>
              Cart <span className="count">{cart.count}</span>
            </a>
            <button
              type="button"
              className="pill switch"
              aria-pressed={inspect}
              onClick={() => setInspect(!inspect)}
            >
              Boundaries <i />
            </button>
            <fieldset className="pill ds" aria-label="Design system version">
              DS
              {(Object.keys(modes) as (keyof typeof modes)[]).map((value) => (
                <button
                  type="button"
                  key={value}
                  disabled={!kits}
                  data-set={value}
                  aria-pressed={mode === value}
                  onClick={() => setMode(value)}
                >
                  {modes[value]}
                </button>
              ))}
            </fieldset>
            <button type="button" className="pill" onClick={() => setConfig('host')}>
              Inspect Config
            </button>
          </div>
          <div className="inspectbar">
            <b>Boundary Inspector on</b>
            {['host', ...Object.keys(channels)].map((name) => (
              <span key={name} data-region={name}>
                {name}
              </span>
            ))}
          </div>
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
              <Logo />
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
