import { useState } from 'react';
import { Dialog, SearchIcon } from '../../shared/components';
import type { Product, Version } from '../../shared/contracts';
import { products, campaign } from '../../shared/products';
import logo from '../../shared/zephyr.svg';
import '../../shared/store.css';
import { useCart } from './cart';
import { labels, useDesign } from './useDesign';
import Hero from './Hero';
import Catalog from './Catalog';
import Campaign from './Campaign';
import ProductDetail from './ProductDetail';
import Recommendations from './Recommendations';
import Checkout from './Checkout';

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
  const [config, setConfig] = useState(false);
  const [selected, setSelected] = useState<Product>();
  const [category, setCategory] = useState('');
  const cart = useCart();
  const { ui, select, status } = useDesign();
  const versions = (
    <div className="pill ds" role="group" aria-label="Design system version">
      Design system
      {(Object.keys(labels) as Version[]).map(version => (
        <button
          key={version}
          data-set={version}
          aria-pressed={ui?.version === version}
          onClick={() => select(version)}
        >
          {labels[version]}
        </button>
      ))}
    </div>
  );
  if (!ui) {
    return (
      <main className="loading">
        <Logo />
        <p role="status">{status}</p>
        {versions}
      </main>
    );
  }
  const release = ui.name + ' ' + labels[ui.version];
  function compose() {
    setInspect(true);
    document.getElementById('top')?.scrollIntoView();
  }
  return (
    <div className="page" id="top" data-inspect={inspect ? '' : undefined} data-ds={ui.version}>
      <header className="region">
        <div className="top">
          <Logo />
          <nav aria-label="Main">
            <a href="#products">Shop</a>
            <a href="#campaign">Lookbook</a>
            <a href="#design">Provider</a>
          </nav>
          <button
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
            className="pill switch"
            aria-pressed={inspect}
            onClick={() => setInspect(!inspect)}
          >
            Boundaries <i />
          </button>
          {versions}
          <button className="pill" onClick={() => setConfig(true)}>
            Inspect Config
          </button>
        </div>
        <div className="inspectbar">
          <b>Boundary Inspector on</b>
          <span>Consumer · Rsbuild</span>
          <span>Provider · {release}</span>
        </div>
        {status && (
          <p className="status" role="status">
            {status}
          </p>
        )}
      </header>

      <section className="region hero">
        <Hero product={products[0]} compose={compose} ui={ui} />
      </section>
      <div className="body">
        <main className="main">
          <section className="region" id="products">
            <Catalog
              products={products}
              open={setSelected}
              category={category}
              setCategory={setCategory}
              ui={ui}
            />
          </section>
          <section className="region recs">
            <Recommendations products={recommended} open={setSelected} ui={ui} />
          </section>
        </main>
        <aside className="rail">
          <section className="region panel" id="cart">
            <Checkout {...cart} ui={ui} />
          </section>
          <section className="region panel deployment" id="design">
            <h2>Design system</h2>
            <p aria-live="polite">{release}</p>
            <a href={new URL(ui.entry).origin} target="_blank" rel="noreferrer">
              Open provider ↗
            </a>
          </section>
        </aside>
      </div>
      <section className="region campaign" id="campaign">
        <Campaign group={campaign} portrait={products[2].looks[0]} />
      </section>
      <footer className="region">
        <div className="cols">
          <div>
            <Logo />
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
            <a href="#design">Design system</a>
          </div>
          <div>
            <h3>Federation</h3>
            <a href="#top" onClick={compose}>
              Boundary inspector
            </a>
            <a href="#design">Active provider</a>
            <a href="https://github.com/ZephyrCloudIO/zephyr-examples/tree/main/module-federation/react-rsbuild">
              View source
            </a>
          </div>
        </div>
      </footer>

      {config && (
        <Dialog title="Federation config" close={() => setConfig(false)}>
          <p>Consumer · Rsbuild</p>
          <code>{location.origin}</code>
          <p>Provider · {release}</p>
          <a className="entry" href={ui.entry} target="_blank" rel="noreferrer">
            {ui.entry}
          </a>
          <p>
            The provider exposes Button and Card through ./design. Both apps share React and React
            DOM as singletons.
          </p>
        </Dialog>
      )}
      {selected && (
        <Dialog title={selected.name} close={() => setSelected(undefined)}>
          <ProductDetail
            product={selected}
            ui={ui}
            add={(item, option) => {
              cart.add(item, option);
              setSelected(undefined);
              document.getElementById('cart')?.scrollIntoView({ block: 'nearest' });
            }}
          />
        </Dialog>
      )}
    </div>
  );
}
