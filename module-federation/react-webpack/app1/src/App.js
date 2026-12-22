import { lazy, useState } from 'react';
import { useCart } from '../../shared/cart';
import { campaign, products } from '../../shared/products';
import Shop from '../../shared/Shop';
import logo from '../../shared/zephyr.svg';
import Hero from './Hero';
import Campaign from './Campaign';

const Catalog = lazy(() => import('webpack_store_remote/Catalog'));
const ProductDetail = lazy(() => import('webpack_store_remote/ProductDetail'));
const Checkout = lazy(() => import('webpack_store_remote/Checkout'));

export default function App() {
  const [inspect, setInspect] = useState(false);
  const cart = useCart();

  return (
    <div className="page" id="top" data-inspect={inspect || undefined}>
      <header>
        <div className="top">
          <a className="logo" href="#top">
            <span>
              <img src={logo} alt="" />
            </span>
            Zephyr Store
          </a>
          <nav aria-label="Main">
            <a href="#products">Shop</a>
            <a href="#campaign">Lookbook</a>
          </nav>
          <button
            className="pill switch"
            aria-pressed={inspect}
            onClick={() => setInspect(!inspect)}
          >
            Boundaries <i />
          </button>
          <a className="pill" href="#cart">
            <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0" />
            </svg>
            Cart <span className="count">{cart.count}</span>
          </a>
        </div>
        {inspect && (
          <div className="inspectbar">
            <b>Webpack Module Federation</b>
            <span data-region="host">app1 · Host · Cart state</span>
            <span data-region="remote">app2 · Remote · Store components</span>
          </div>
        )}
      </header>
      <section className="hero flush" data-region="host">
        <span className="tag">app1 · Host</span>
        <Hero
          product={products[0]}
          compose={() => {
            setInspect(true);
            document.getElementById('products').scrollIntoView();
          }}
        />
      </section>
      <Shop Catalog={Catalog} ProductDetail={ProductDetail} Checkout={Checkout} cart={cart} />
      <section id="campaign" className="campaign" data-region="host">
        <span className="tag">app1 · Host</span>
        <Campaign group={campaign} portrait={products[2].looks[0]} />
      </section>
      <footer>
        <a href="#top">NEVER LOCALHOST · Drop 04 ↑</a>
        <a href="https://github.com/ZephyrCloudIO/zephyr-examples/tree/main/module-federation/react-webpack">
          View source ↗
        </a>
      </footer>
    </div>
  );
}
