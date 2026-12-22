import { useState, type ReactNode, type ComponentType } from 'react';
import { Dialog, SearchIcon } from './components';
import { useCart } from './cart';
import type { CardProps, Product } from './contracts';
import Catalog from './Catalog';
import Campaign from './Campaign';
import Hero from './Hero';
import Checkout from './Checkout';
import ProductDetail from './ProductDetail';

function Logo() {
  return (
    <a className="logo" href="#top">
      <span>
        <img src="/zephyr.svg" alt="" />
      </span>
      Zephyr Store
    </a>
  );
}

export function Store({
  Card,
  status,
  children,
}: {
  Card: ComponentType<CardProps> | null;
  status: string;
  children: ReactNode;
}) {
  const [selected, setSelected] = useState<Product>();
  const [category, setCategory] = useState('');
  const cart = useCart();
  function add(product: Product, option: string) {
    cart.add(product, option);
    setSelected(undefined);
    document.getElementById('cart')?.scrollIntoView({ block: 'nearest' });
  }
  return (
    <div className="page" id="top">
      <header>
        <div className="top">
          <Logo />
          <nav aria-label="Main">
            <a href="#products">Shop</a>
            <a href="#campaign">Lookbook</a>
            <a href="#release" className="good">
              {status}
            </a>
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
        </div>
      </header>
      <section className="hero">
        <Hero />
      </section>
      <section id="release">{children}</section>
      <div className="body">
        <main id="products">
          {Card ? (
            <Catalog
              Card={Card}
              open={setSelected}
              add={add}
              category={category}
              setCategory={setCategory}
            />
          ) : (
            <p className="none" role="alert">
              The product cards are unavailable. Please reload the page.
            </p>
          )}
        </main>
        <aside id="cart" className="panel">
          <Checkout {...cart} />
        </aside>
      </div>
      <section id="campaign" className="campaign">
        <Campaign />
      </section>
      <footer>
        <div className="cols">
          <div>
            <Logo />
            <p>NEVER LOCALHOST · Drop 04</p>
          </div>
          <div>
            <h3>Shop</h3>
            {['Apparel', 'Desk Hardware', 'Accessories'].map((item) => (
              <a href="#products" key={item} onClick={() => setCategory(item)}>
                {item}
              </a>
            ))}
          </div>
          <div>
            <h3>Collection</h3>
            <a href="#campaign">Lookbook</a>
            <a href="#cart">Your cart</a>
            <a href="#top">Back to top</a>
          </div>
          <div>
            <h3>Federation</h3>
            <a href="#release">Product card release</a>
            <a href="https://github.com/ZephyrCloudIO/zephyr-examples/tree/main/module-federation/ssr-runtime-remotes">
              View source
            </a>
          </div>
        </div>
      </footer>
      {selected && (
        <Dialog title={selected.name} close={() => setSelected(undefined)}>
          <ProductDetail product={selected} add={add} />
        </Dialog>
      )}
    </div>
  );
}
