import { lazy, useState } from 'react';
import {
  Dialog,
  StoreToolbar,
  useChannels,
  type DesignMode,
  StoreLogo,
  useCart,
} from 'zephyr-examples-storefront/react';
import { render } from '../../shared/standalone';
import type { Product, Region } from '../../shared/contracts';
import { products, campaign } from 'zephyr-examples-storefront/catalog';
import logo from 'zephyr-examples-storefront/assets/zephyr.svg';
import { Config } from './Config';
import { useDesign } from './useDesign';
import { Remote, Tag } from './Remote';

const Hero = lazy(() => import('rsbuild_catalog/Hero'));
const Catalog = lazy(() => import('rsbuild_catalog/Catalog'));
const Campaign = lazy(() => import('rsbuild_catalog/Campaign'));
const ProductDetail = lazy(() => import('rsbuild_product/ProductDetail'));
const Recommendations = lazy(() => import('rsbuild_product/Recommendations'));
const Checkout = lazy(() => import('rsbuild_checkout/Checkout'));
const Account = lazy(() => import('rsbuild_account/Account'));

const recommended = [products[1], products[3], products[4], products[5]];

function App() {
  const [inspect, setInspect] = useState(false);
  const [config, setConfig] = useState(false);
  const [mode, setMode] = useState<DesignMode>('v1');
  const [selected, setSelected] = useState<Product>();
  const [category, setCategory] = useState('');
  const cart = useCart(products);
  const { channels, release } = useChannels();

  const { kits, error } = useDesign(mode);

  function kit(region?: Region) {
    const version =
      mode === 'split' ? (region && channels[region] !== 'Production' ? 'v2' : 'v1') : mode;
    return kits[version];
  }
  const host = kit().version;
  const catalog = kit('catalog'),
    product = kit('product'),
    checkout = kit('checkout'),
    account = kit('account');
  function compose() {
    setInspect(true);
    setMode('split');
  }
  return (
    <div className="page" id="top" data-inspect={inspect ? '' : undefined} data-ds={host}>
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
        />
        <span className="vh" aria-live="polite">
          {mode === 'split' ? `Split · ${kits.v1.name} · ${kits.v2.name}` : kits[mode].name}
        </span>
        {error && (
          <p className="none" role="alert">
            {error}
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
                setMode('split');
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
            <a href="https://github.com/ZephyrCloudIO/zephyr-examples/tree/main/module-federation/react-rsbuild">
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
                document.getElementById('cart')?.scrollIntoView({ block: 'nearest' });
              }}
            />
          </Remote>
        </Dialog>
      )}
    </div>
  );
}

render(<App />);
