import { useState } from 'react';
import { Link, Outlet, useRouterState } from '@tanstack/react-router';
import { campaign, products } from './products';
import logo from './zephyr.svg';
import { Card } from './Card';

const modules: Record<string, string> = {
  '/products': 'catalog/ProductList',
  '/products/$productId': 'catalog/ProductDetail',
  '/checkout': 'checkout/Checkout',
};

export function Layout({ count, standalone }: { count: number; standalone: boolean }) {
  const [inspect, setInspect] = useState(false);
  const route = useRouterState({
    select: state => state.matches[state.matches.length - 1]?.routeId ?? '/',
  });
  const module = modules[route];
  const owner = standalone ? 'Catalog preview' : 'TanStack Router + Rsbuild';
  return (
    <div className="page" data-inspect={inspect ? '' : undefined}>
      <header data-region="host">
        <div className="top">
          <Link className="logo" to="/">
            <span>
              <img src={logo} alt="" />
            </span>
            Zephyr Store
          </Link>
          <nav aria-label="Main">
            <Link to="/products">Shop</Link>
            <Link to="/" hash="campaign" activeOptions={{ includeHash: true }}>
              Lookbook
            </Link>
          </nav>
          <button
            className="pill switch"
            aria-pressed={inspect}
            onClick={() => setInspect(!inspect)}
          >
            Boundaries <i />
          </button>
          <Link className="pill cart" to="/checkout">
            <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0" />
            </svg>
            Cart{' '}
            <span className="count" aria-live="polite">
              {count}
            </span>
          </Link>
        </div>
        {inspect && (
          <div className="inspectbar">
            <b>
              {standalone ? 'Local preview' : 'Host'} · {owner}
            </b>
            <span>{route}</span>
            <span data-region={module?.split('/')[0] ?? 'host'}>{module ?? 'Home'}</span>
          </div>
        )}
      </header>
      <main data-region={module?.split('/')[0] ?? 'host'}>
        <Outlet />
      </main>
      <footer data-region="host">
        <Link to="/">NEVER LOCALHOST · Drop 04</Link>
        <span>{owner}</span>
        <a href="https://github.com/ZephyrCloudIO/zephyr-examples/tree/main/module-federation/tanstack-router-rsbuild">
          View source ↗
        </a>
      </footer>
    </div>
  );
}

export function Home() {
  const [view, setView] = useState(0);
  const product = products[0];
  const shot = product.looks[view];
  return (
    <>
      <section className="hero">
        <img
          className="photo"
          src={shot.src}
          alt={shot.alt}
          style={{ objectPosition: shot.objectPosition }}
        />
        <div className="copy">
          <h1 className="display">
            Never
            <br />
            Localhost
          </h1>
          <div className="name">
            <Link to="/products/$productId" params={{ productId: product.id }}>
              {product.name}
            </Link>
            <span>${product.price}</span>
            <small>{product.badge}</small>
          </div>
          <p>{product.description}</p>
          <div className="acts">
            <Link className="btn main" to="/products">
              Shop the Drop
            </Link>
            <Link className="btn" to="/products/$productId" params={{ productId: product.id }}>
              View Edge Hoodie
            </Link>
          </div>
        </div>
        <div className="views" role="group" aria-label="Edge Hoodie view">
          {product.looks.map((image, i) => (
            <button key={image.src} aria-pressed={i === view} onClick={() => setView(i)}>
              <img src={image.src} alt="" />
              {i ? 'Back' : 'Front'}
            </button>
          ))}
        </div>
      </section>
      <section className="collection">
        <div className="head">
          <h2>Frequently Federated Together</h2>
          <Link to="/products">Shop all →</Link>
        </div>
        <div className="grid">
          {products.slice(1, 4).map(item => (
            <Card key={item.sku} product={item} />
          ))}
        </div>
      </section>
      <section className="campaign" id="campaign">
        <img loading="lazy" src={campaign.src} alt={campaign.alt} />
        <div>
          <Link to="/products/$productId" params={{ productId: products[2].id }}>
            <img loading="lazy" src={products[2].looks[0].src} alt={products[2].looks[0].alt} />
          </Link>
          <h2 className="display">
            Push to prod.
            <br />
            Pull up at six.
          </h2>
          <p>The court is cracked. The lights still work. Meet us there after the last deploy.</p>
        </div>
      </section>
    </>
  );
}
