import { useState } from 'react';
import {
  Dialog,
  StoreToolbar,
  useChannels,
  type DesignMode,
  StoreLogo,
  useCart,
} from 'zephyr-examples-storefront/react';
import { fallback } from '../../shared/components';
import type { Product, Region } from '../../shared/contracts';
import { products, campaign } from 'zephyr-examples-storefront/server-catalog';
import { Release } from './Release';
import type { RenderInfo } from './render-info';
import { describeConfig, type Modules } from './federation';
import { Remote, Tag } from './Remote';

const recommended = [products[1], products[3], products[4], products[5]];

export function App({
  info,
  modules,
  browserDemo = false,
}: {
  info: RenderInfo;
  modules: Partial<Modules>;
  browserDemo?: boolean;
}) {
  const {
    catalog: listing,
    product: details,
    account: profile,
    checkout: basket,
    design: kits,
  } = modules;
  const [inspect, setInspect] = useState(false);
  const [config, setConfig] = useState(false);
  const [mode, setMode] = useState<DesignMode>('v1');
  const [selected, setSelected] = useState<Product>();
  const [category, setCategory] = useState('');
  const cart = useCart(products, 'store-cart');
  const { channels, release } = useChannels();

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
    setMode('split');
  }
  function add(item: Product, option: string) {
    cart.add(item, option);
    setSelected(undefined);
    document.getElementById('cart')?.scrollIntoView({ block: 'nearest' });
  }
  return (
    <div
      className="page"
      id="top"
      data-inspect={inspect ? '' : undefined}
      data-ds={host.version}
      style={host.tokens}
    >
      <header className="remote flush" data-region="host">
        <Tag name="host" version={host.version} />
        <StoreToolbar
          logo={<StoreLogo src="/zephyr.svg" />}
          count={cart.count}
          inspect={inspect}
          onInspect={setInspect}
          mode={kits ? mode : 'v1'}
          onMode={setMode}
          onConfig={() => setConfig(true)}
          disabled={!kits}
        />
        {!kits && (
          <p className="none" role="alert">
            Design system unavailable. Using built-in v1.4 styles.
          </p>
        )}
      </header>

      <Remote name="catalog" className="hero flush" ui={catalog}>
        {listing && <listing.Hero product={products[0]} compose={compose} ui={catalog} />}
      </Remote>
      <div className="body">
        <main className="main">
          <Remote name="catalog" id="products" ui={catalog}>
            {listing && (
              <listing.Catalog
                products={products}
                ProductCard={details?.ProductCard}
                add={add}
                open={setSelected}
                category={category}
                setCategory={setCategory}
                ui={catalog}
              />
            )}
          </Remote>
          <Remote name="product" className="recs" ui={product}>
            {details && (
              <details.Recommendations products={recommended} open={setSelected} ui={product} />
            )}
          </Remote>
        </main>
        <aside className="rail">
          <Remote name="checkout" id="cart" className="panel" ui={checkout}>
            {basket && <basket.Checkout {...cart} ui={checkout} />}
          </Remote>
          <Remote name="account" id="account" className="panel" ui={account}>
            {profile && (
              <profile.Account
                channels={channels}
                ui={account}
                release={(name, channel) => {
                  release(name, channel);
                  setMode('split');
                }}
              />
            )}
          </Remote>
        </aside>
      </div>
      <Release info={info} browserDemo={browserDemo} version={host.version} />
      <Remote name="catalog" id="campaign" className="campaign" ui={catalog}>
        {listing && <listing.Campaign group={campaign} portrait={products[2].looks[0]} />}
      </Remote>
      <footer className="remote flush" data-region="host">
        <Tag name="host" version={host.version} />
        <div className="cols">
          <div>
            <StoreLogo src="/zephyr.svg" />
            <p>NEVER LOCALHOST · Drop 04</p>
          </div>
          <div>
            <h3>Shop</h3>
            {['Apparel', 'Desk Hardware', 'Accessories'].map(item => (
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
            <a href="#release">Product card release</a>
            <a href="https://github.com/ZephyrCloudIO/zephyr-examples/tree/main/module-federation/ssr-runtime-remotes">
              View source
            </a>
          </div>
        </div>
      </footer>

      {config && (
        <Dialog title="Federation config" close={() => setConfig(false)}>
          <p>
            Vite host · {browserDemo ? 'Browser only' : 'Fastify SSR'} ·{' '}
            {info.cohort ?? 'Unavailable'} product
          </p>
          <a className="good" href="#release" onClick={() => setConfig(false)}>
            Inspect product release
          </a>
          <pre>{JSON.stringify(describeConfig(info, browserDemo), null, 2)}</pre>
          <p>
            The design system in Split uses v1.4 for Production and v2.0 for Canary and Preview.
            Manage these demo channels under Account.
          </p>
        </Dialog>
      )}
      {selected && (
        <Dialog title={selected.name} close={() => setSelected(undefined)}>
          <Remote name="product" ui={product}>
            {details && <details.ProductDetail product={selected} ui={product} add={add} />}
          </Remote>
        </Dialog>
      )}
    </div>
  );
}
