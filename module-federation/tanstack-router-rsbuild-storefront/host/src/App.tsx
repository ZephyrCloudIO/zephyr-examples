import { lazy, use, useEffect, useState } from 'react';
import { Dialog, SearchIcon, v1 } from '../../shared/components';
import { Link, Outlet, useLocation, useNavigate } from '@tanstack/react-router';
import { CartContext, KitContext } from '../../shared/router';
import { useChannels } from '../../shared/channels';
import type { Kit, Product, Region, Version } from '../../shared/contracts';
import { products, campaign } from 'zephyr-examples-storefront/catalog';
import logo from 'zephyr-examples-storefront/assets/zephyr.svg';
import { FederationConfig } from './FederationConfig';
import { Remote, Tag } from '../../shared/Remote';

const Hero = lazy(() => import('router_catalog/Hero'));
export const Catalog = lazy(() => import('router_catalog/Catalog'));
const Campaign = lazy(() => import('router_catalog/Campaign'));
const Recommendations = lazy(() => import('router_product/Recommendations'));
export const Checkout = lazy(() => import('router_checkout/Checkout'));
const Account = lazy(() => import('router_account/Account'));

const modes = { v1: 'v1.4', split: 'Split', v2: 'v2.0' };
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
  const [mode, setMode] = useState<keyof typeof modes>('v1');
  const navigate = useNavigate();
  const landing = useLocation({ select: loc => loc.pathname === '/' || loc.state.quickView });
  function open(item: Product) {
    void navigate({
      to: '/products/$productId',
      params: { productId: item.id },
      state: { quickView: true },
      search: true,
      resetScroll: false,
    });
  }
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
        <div className="top">
          <Logo />
          <nav aria-label="Main">
            <Link to="/products">Shop</Link>
            <Link to="/" hash="campaign">
              Lookbook
            </Link>
            <Link to="/" hash="account">
              Account
            </Link>
          </nav>
          <button
            className="pill find"
            onClick={() => {
              const input = document.querySelector<HTMLInputElement>('#products input');
              if (input) input.focus();
              else void navigate({ to: '/products', hash: 'search' });
            }}
          >
            <SearchIcon />
            Search gear
          </button>
          <Link className="pill" to="/checkout">
            <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0" />
            </svg>
            Cart{' '}
            <span className="count" aria-live="polite">
              {cart.count}
            </span>
          </Link>
          <button
            className="pill switch"
            aria-pressed={inspect}
            onClick={() => setInspect(!inspect)}
          >
            Boundaries <i />
          </button>
          <div className="pill ds" role="group" aria-label="Design system version">
            DS
            {(Object.keys(modes) as (keyof typeof modes)[]).map(value => (
              <button
                key={value}
                disabled={!kits}
                data-set={value}
                aria-pressed={mode === value}
                onClick={() => setMode(value)}
              >
                {modes[value]}
              </button>
            ))}
          </div>
          <button className="pill" onClick={() => setConfig(true)}>
            Inspect Config
          </button>
        </div>
        <div className="inspectbar">
          <b>Boundary Inspector on</b>
          {['host', ...Object.keys(channels)].map(name => (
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

      {landing && (
        <>
          <Remote name="catalog" className="hero flush" version={catalog.version}>
            <Hero product={products[0]} compose={compose} ui={catalog} />
          </Remote>
          <div className="body">
            <main className="main">
              <Remote name="catalog" id="products" version={catalog.version}>
                <Catalog products={products} open={open} ui={catalog} />
              </Remote>
              <Remote name="product" className="recs" version={product.version}>
                <Recommendations products={recommended} open={open} ui={product} />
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
        </>
      )}
      <KitContext value={kit}>
        <Outlet />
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
            <a href="https://github.com/ZephyrCloudIO/zephyr-examples/tree/main/module-federation/tanstack-router-rsbuild-storefront">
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
