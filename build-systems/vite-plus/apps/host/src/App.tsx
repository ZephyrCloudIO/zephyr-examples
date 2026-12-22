import { Component, lazy, Suspense, useState, type ReactNode } from "react";
import { campaign, Checkout, Dialog, products, useCart } from "@store/gear";
import logo from "@store/gear/zephyr.svg";
import Hero from "./Hero";
import { localEntry } from "./catalog-entry";

const Catalog = lazy(async () => {
  // Keep the dev server on this workspace's catalog after the first deployment.
  if (import.meta.env.DEV) {
    const response = await fetch("/zephyr-manifest.json");
    if (response.ok) {
      const manifest = await response.json();
      const uid = manifest.dependencies?.vite_plus_catalog?.application_uid;
      if (uid) sessionStorage.setItem(uid, localEntry);
    }
  }
  return import("vite_plus_catalog/Catalog");
});

class CatalogBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="none" role="alert">
          The catalog is unavailable. <button onClick={() => location.reload()}>Reload page</button>
        </div>
      );
    }
    return this.props.children;
  }
}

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
  const cart = useCart();
  const [inspect, setInspect] = useState(false);
  const [explore, setExplore] = useState(false);
  const portrait = products[2].looks[0];
  return (
    <div className="page" id="top" data-inspect={inspect || undefined}>
      <header className="top">
        <Logo />
        <nav aria-label="Main">
          <a href="#products">Shop</a>
          <a href="#campaign">Lookbook</a>
          <button className="switch" aria-pressed={inspect} onClick={() => setInspect(!inspect)}>
            Boundaries <i />
          </button>
        </nav>
        <a className="pill" href="#cart">
          <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0" />
          </svg>
          Cart <span className="count">{cart.count}</span>
        </a>
      </header>
      <section className="hero" data-owner="apps/host">
        <Hero inspect={() => setExplore(true)} />
      </section>
      <div className="body">
        <main id="products" data-owner="apps/catalog · remote">
          <CatalogBoundary>
            <Suspense fallback={<p role="status">Loading catalog…</p>}>
              <Catalog add={cart.add} />
            </Suspense>
          </CatalogBoundary>
        </main>
        <aside className="panel" id="cart" data-owner="packages/gear · shared">
          <Checkout {...cart} />
        </aside>
      </div>
      <section id="campaign" className="campaign" data-owner="apps/host">
        <img loading="lazy" src={campaign.src} alt={campaign.alt} />
        <div>
          <figure>
            <img loading="lazy" src={portrait.src} alt={portrait.alt} />
          </figure>
          <h2 className="display">
            Push to prod.
            <br />
            Pull up at six.
          </h2>
          <p>The court is cracked. The lights still work. Meet us there after the last deploy.</p>
        </div>
      </section>
      <footer>
        <Logo />
        <p>NEVER LOCALHOST · Drop 04</p>
        <a href="#top">Back to top ↑</a>
      </footer>
      {explore && (
        <Dialog title="Vite+ workspace" close={() => setExplore(false)}>
          <p>
            <b>apps/catalog</b> provides the product grid and detail view. Vite+ builds this remote
            first.
          </p>
          <p>
            <b>apps/host</b> loads the catalog from Zephyr and keeps the cart state.
          </p>
          <p>
            Both apps import product data, styles and checkout from <b>packages/gear</b> at build
            time.
          </p>
          <button
            className="btn main"
            onClick={() => {
              setInspect(true);
              setExplore(false);
            }}
          >
            Show boundaries
          </button>
        </Dialog>
      )}
    </div>
  );
}
