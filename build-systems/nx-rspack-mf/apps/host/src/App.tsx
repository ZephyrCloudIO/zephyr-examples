import { lazy, useState } from 'react';
import { Dialog, SearchIcon } from '@store/ui/components';
import { useCart } from '@store/ui/cart';
import { Inspector, Remote, names, type Project } from './Projects';
import type { Product } from '@store/ui/contracts';
import { products, campaign } from '@store/ui/products';
import logo from '@store/ui/zephyr.svg';
const Hero = lazy(() => import('nx_catalog/Hero'));
const Catalog = lazy(() => import('nx_catalog/Catalog'));
const Campaign = lazy(() => import('nx_catalog/Campaign'));
const ProductDetail = lazy(() => import('nx_catalog/ProductDetail'));
const Recommendations = lazy(() => import('nx_catalog/Recommendations'));
const Checkout = lazy(() => import('nx_checkout/Checkout'));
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
  const [project, inspectProject] = useState<Project>();
  const [preview, setPreview] = useState({ catalog: false, checkout: false });
  const [category, setCategory] = useState('');
  const [selected, setSelected] = useState<Product>();
  const cart = useCart();

  function toggle(name: keyof typeof preview) {
    setPreview((current) => ({ ...current, [name]: !current[name] }));
  }

  function compose() {
    setInspect(true);
    inspectProject('host');
  }

  return (
    <div className="page" id="top" data-inspect={inspect ? '' : undefined} data-ds="v1">
      <header className="remote flush" data-region="host">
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
          <button type="button" className="pill" onClick={() => inspectProject('host')}>
            Nx projects
          </button>
        </div>
        <div className="inspectbar">
          <b>Boundary Inspector on</b>
          {names.map((name) => (
            <button
              type="button"
              key={name}
              data-region={name}
              onClick={() => inspectProject(name)}
            >
              nx_{name === 'host' ? 'store_host' : name}
            </button>
          ))}
        </div>
      </header>

      <Remote
        name="catalog"
        className="hero flush"
        preview={preview.catalog}
        inspect={inspectProject}
      >
        <Hero product={products[0]} compose={compose} />
      </Remote>
      <div className="body">
        <main className="main">
          <Remote name="catalog" id="products" preview={preview.catalog} inspect={inspectProject}>
            <Catalog
              products={products}
              open={setSelected}
              category={category}
              setCategory={setCategory}
            />
          </Remote>
          <Remote
            name="catalog"
            className="recs"
            preview={preview.catalog}
            inspect={inspectProject}
          >
            <Recommendations products={recommended} open={setSelected} />
          </Remote>
        </main>
        <aside className="rail">
          <Remote
            name="checkout"
            id="cart"
            className="panel"
            preview={preview.checkout}
            inspect={inspectProject}
          >
            <Checkout {...cart} />
          </Remote>
          <section className="remote panel" id="account" data-region="host">
            <button type="button" className="tag" onClick={() => inspectProject('host')}>
              nx_store_host ↗
            </button>
            <div className="who">
              <i>AP</i>
              <div>
                <b>Ada Park</b>
                <br />
                <small>Developer account</small>
              </div>
            </div>
            <h2>Release channels</h2>
            {(['catalog', 'checkout'] as const).map((name) => (
              <button
                type="button"
                className="chan"
                key={name}
                data-region={name}
                aria-pressed={preview[name]}
                onClick={() => toggle(name)}
              >
                <code>nx_{name}</code>
                <span>{preview[name] ? 'Preview' : 'Production'}</span>
              </button>
            ))}
            <p>Choose a remote to preview its styles. This demo changes only this page.</p>
          </section>
        </aside>
      </div>
      <Remote
        name="catalog"
        id="campaign"
        className="campaign"
        preview={preview.catalog}
        inspect={inspectProject}
      >
        <Campaign group={campaign} portrait={products[2].looks[0]} />
      </Remote>
      <footer className="remote flush" data-region="host">
        <button type="button" className="tag" onClick={() => inspectProject('host')}>
          nx_store_host ↗
        </button>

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
            <a href="https://github.com/ZephyrCloudIO/zephyr-examples/tree/main/build-systems/nx-rspack-mf">
              View source
            </a>
          </div>
        </div>
      </footer>

      {project && (
        <Inspector
          name={project}
          select={inspectProject}
          close={() => inspectProject(undefined)}
          preview={preview}
          toggle={toggle}
        />
      )}
      {selected && (
        <Dialog title={selected.name} close={() => setSelected(undefined)}>
          <Remote name="catalog" preview={preview.catalog} inspect={inspectProject}>
            <ProductDetail
              product={selected}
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
