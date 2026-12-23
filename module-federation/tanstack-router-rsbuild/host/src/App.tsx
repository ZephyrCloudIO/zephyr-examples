import { retryable } from './remote';
import { createContext, use, useEffect, useState } from 'react';
import {
  Dialog,
  StoreToolbar,
  useChannels,
  type DesignMode,
  type Kit,
  type Product,
  type Region,
  type Version,
} from 'zephyr-examples-storefront/react';
import { lazyRouteComponent, Link, Outlet, useNavigate } from '@tanstack/react-router';
import { CartContext, KitContext, v1 } from '../../shared/router';
import { products, campaign } from 'zephyr-examples-storefront/catalog';
import logo from 'zephyr-examples-storefront/assets/zephyr.svg';
import { FederationConfig } from './FederationConfig';
import { Remote, Tag } from '../../shared/Remote';

const Hero = lazyRouteComponent(
  retryable('router_catalog/Hero', () => import('router_catalog/Hero'))
);
export const Catalog = lazyRouteComponent(
  retryable('router_catalog/Catalog', () => import('router_catalog/Catalog'))
);
const Campaign = lazyRouteComponent(
  retryable('router_catalog/Campaign', () => import('router_catalog/Campaign'))
);
const Recommendations = lazyRouteComponent(
  retryable('router_product/Recommendations', () => import('router_product/Recommendations'))
);
export const Checkout = lazyRouteComponent(
  retryable('router_checkout/Checkout', () => import('router_checkout/Checkout'))
);
const Account = lazyRouteComponent(
  retryable('router_account/Account', () => import('router_account/Account'))
);

const recommended = [products[1], products[3], products[4], products[5]];

function Logo() {
  return (
    <Link className="logo" to="/" hash="top">
      <span>
        <img src={logo} alt="" />
      </span>
      Zephyr Store
    </Link>
  );
}

export default function App() {
  const [inspect, setInspect] = useState(false);
  const [config, setConfig] = useState(false);
  const [mode, setMode] = useState<DesignMode>('v1');
  const navigate = useNavigate();
  const [kits, setKits] = useState<Record<Version, Kit> | null>();
  const cart = use(CartContext)!;
  const { channels, release } = useChannels();

  useEffect(() => {
    Promise.all([import('router_design/v1'), import('router_design/v2')])
      .then(([v1, v2]) => setKits({ v1: v1.default, v2: v2.default }))
      .catch(() => setKits(null));
  }, []);
  function kit(region?: Region) {
    const version =
      mode === 'split' ? (region && channels[region] !== 'Production' ? 'v2' : 'v1') : mode;
    return kits?.[version] ?? v1;
  }
  const host = kit().version;
  function changeChannel(...args: Parameters<typeof release>) {
    release(...args);
    setMode('split');
  }
  function compose() {
    setInspect(true);
    setMode('split');
  }
  return (
    <div className="page" id="top" data-inspect={inspect ? '' : undefined} data-ds={host}>
      <header className="remote flush" data-region="host">
        <Tag name="host" version={host} />
        <StoreToolbar
          logo={<Logo />}
          count={cart.count}
          inspect={inspect}
          onInspect={setInspect}
          mode={mode}
          onMode={setMode}
          onConfig={() => setConfig(true)}
          disabled={!kits}
          navigation={
            <>
              <Link to="/products">Shop</Link>
              <Link to="/" hash="campaign">
                Lookbook
              </Link>
              <Link to="/" hash="account">
                Account
              </Link>
            </>
          }
          cartLink={content => (
            <Link className="pill" to="/checkout">
              {content}
            </Link>
          )}
          onSearch={() => {
            const input = document.querySelector<HTMLInputElement>('#products input');
            if (input) input.focus();
            else void navigate({ to: '/products', hash: 'search' });
          }}
        />
        {kits === null && (
          <p className="none" role="alert">
            Design system unavailable. Using built-in v1.4 styles.
          </p>
        )}
      </header>

      <KitContext value={kit}>
        <HomeContext value={{ compose, channels, release: changeChannel }}>
          <Outlet />
        </HomeContext>
      </KitContext>
      <footer className="remote flush" data-region="host">
        <Tag name="host" version={host} />
        <div className="cols">
          <div>
            <Logo />
            <p>NEVER LOCALHOST · Drop 04</p>
          </div>
          <div>
            <h3>Shop</h3>
            {['Apparel', 'Desk Hardware', 'Accessories'].map(item => (
              <Link to="/products" key={item} search={{ category: item }}>
                {item}
              </Link>
            ))}
          </div>
          <div>
            <h3>Collection</h3>
            <Link to="/" hash="campaign">
              Lookbook
            </Link>
            <Link to="/checkout">Your cart</Link>
            <Link to="/" hash="account">
              Account
            </Link>
          </div>
          <div>
            <h3>Federation</h3>
            <Link to="/" hash="top" onClick={compose}>
              Boundary inspector
            </Link>
            <Link to="/" hash="account">
              Release channels
            </Link>
            <a href="https://github.com/ZephyrCloudIO/zephyr-examples/tree/main/module-federation/tanstack-router-rsbuild">
              View source
            </a>
          </div>
        </div>
      </footer>

      {config && (
        <Dialog title="Federation config" close={() => setConfig(false)}>
          <FederationConfig />
          <p>
            Split uses v1.4 for Production and v2.0 for Canary and Preview. Manage these demo
            channels under Account.
          </p>
        </Dialog>
      )}
    </div>
  );
}

const HomeContext = createContext<
  (ReturnType<typeof useChannels> & { compose: () => void }) | null
>(null);

export function Home() {
  const { compose, channels, release } = use(HomeContext)!;
  const kit = use(KitContext);
  const cart = use(CartContext)!;
  const navigate = useNavigate();
  function open(item: Product) {
    void navigate({
      to: '/products/$productId',
      params: { productId: item.id },
      state: { quickView: true },
      search: true,
      resetScroll: false,
    });
  }
  const catalog = kit('catalog'),
    product = kit('product'),
    checkout = kit('checkout'),
    account = kit('account');
  return (
    <>
      <Remote retry={Hero.preload} name="catalog" className="hero flush" version={catalog.version}>
        <Hero product={products[0]} compose={compose} ui={catalog} />
      </Remote>
      <div className="body">
        <main className="main">
          <Remote retry={Catalog.preload} name="catalog" id="products" version={catalog.version}>
            <Catalog products={products} open={open} ui={catalog} />
          </Remote>
          <Remote
            retry={Recommendations.preload}
            name="product"
            className="recs"
            version={product.version}
          >
            <Recommendations products={recommended} open={open} ui={product} />
          </Remote>
        </main>
        <aside className="rail">
          <Remote
            retry={Checkout.preload}
            name="checkout"
            id="cart"
            className="panel"
            version={checkout.version}
          >
            <Checkout {...cart} ui={checkout} />
          </Remote>
          <Remote name="account" id="account" className="panel" version={account.version}>
            <Account channels={channels} ui={account} release={release} />
          </Remote>
        </aside>
      </div>
      <Remote
        retry={Campaign.preload}
        name="catalog"
        id="campaign"
        className="campaign"
        version={catalog.version}
      >
        <Campaign group={campaign} portrait={products[2].looks[0]} />
      </Remote>
    </>
  );
}
