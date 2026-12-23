import {
  useEffect,
  useState,
  createContext,
  useContext,
  Component,
  Suspense,
  type ReactNode,
  type ComponentType,
} from 'react';
import { useCart, useChannels } from './hooks.js';
import { Dialog } from './components.js';
import { StoreLogo, StoreToolbar } from './StoreToolbar.js';
import { StoreFooter } from './StoreFooter.js';
import { emerald } from './themes.js';
import type { DesignMode } from '../state.js';
import type {
  Kit,
  Product,
  Photo,
  Region,
  Version,
  HeroProps,
  CatalogProps,
  DetailProps,
  AccountProps,
  CampaignProps,
  CheckoutProps,
  RecommendationsProps,
} from './contracts.js';

type Area = Region | 'host';
interface Props {
  views: {
    Hero: ComponentType<HeroProps>;
    Catalog: ComponentType<CatalogProps>;
    Campaign: ComponentType<CampaignProps>;
    Recommendations: ComponentType<RecommendationsProps>;
    ProductDetail: ComponentType<DetailProps>;
    Account: ComponentType<AccountProps>;
    Checkout: ComponentType<CheckoutProps>;
  };
  products: Product[];
  campaign: Photo;
  logo: string;
  source: string;
  bundler: string;
  providers: Record<Version, () => Promise<{ default: Kit & { name?: string } }>>;
  lazyAurora?: boolean;
  productHistory?: boolean;
  cartKey?: string;
  inspector: ReactNode | ((first: Area, close: () => void) => ReactNode);
}

const Labels = createContext<{ bundler: string; inspect?: (name: Area) => void }>({ bundler: '' });
type RemoteProps = {
  name: Region;
  ui: Kit;
  children: ReactNode;
  id?: string;
  className?: string;
};

class Boundary extends Component<Pick<RemoteProps, 'name' | 'children'>> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    if (this.state.failed)
      return (
        <div className="none" role="alert">
          The {this.props.name} remote is unavailable.{' '}
          <button type="button" onClick={() => window.location.reload()}>
            Reload page
          </button>
        </div>
      );
    return this.props.children;
  }
}

function Tag({ name, version }: { name: Area; version: Version }) {
  const { bundler, inspect } = useContext(Labels);
  const label = `${name} · ${bundler} · ds@${version === 'v1' ? '1.4' : '2.0'}`;
  return inspect ? (
    <button type="button" className="tag" onClick={() => inspect(name)}>
      {label}
    </button>
  ) : (
    <span className="tag">{label}</span>
  );
}
function Remote({ name, ui, id, className = '', children }: RemoteProps) {
  return (
    <section id={id} data-region={name} data-ds={ui.version} className={'remote ' + className}>
      <Tag name={name} version={ui.version} />
      <Boundary name={name}>
        <Suspense fallback={<p role="status">Loading {name}…</p>}>{children}</Suspense>
      </Boundary>
    </section>
  );
}

function useProvider(version: Version, load: Props['providers'][Version], enabled: boolean) {
  const [kit, setKit] = useState<(Kit & { name?: string }) | null>();
  useEffect(() => {
    if (!enabled || kit !== undefined) return;
    let active = true;
    load()
      .then(result => {
        if (result.default.version !== version) throw new Error('Unexpected provider version');
        if (active) setKit(result.default);
      })
      .catch(() => {
        if (active) setKit(null);
      });
    return () => {
      active = false;
    };
  }, [version, load, enabled, kit]);
  return kit;
}

export function Storefront({
  views,
  providers,
  products,
  campaign,
  logo,
  source,
  bundler,
  inspector,
  productHistory,
  lazyAurora,
  cartKey,
}: Props) {
  const { Hero, Catalog, Campaign, ProductDetail, Recommendations, Checkout, Account } = views;
  const recommended = [products[1], products[3], products[4], products[5]];
  function selectedProduct() {
    if (!productHistory) return;
    const sku = new URLSearchParams(location.search).get('product');
    return products.find(item => item.sku === sku);
  }

  const [inspect, setInspect] = useState(false);
  const [config, setConfig] = useState<Region | 'host'>();
  const [mode, setMode] = useState<DesignMode>('v1');
  const [selected, select] = useState(selectedProduct);
  useEffect(() => {
    if (!productHistory) return;
    const sync = () => select(selectedProduct());
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, [productHistory, products]);
  function setSelected(item?: Product) {
    if (!productHistory) return select(item);
    const url = new URL(location.href);
    if (item) url.searchParams.set('product', item.sku);
    else url.searchParams.delete('product');
    if (item) history.pushState(null, '', url);
    else history.replaceState(null, '', url);
    select(item);
  }
  const [category, setCategory] = useState('');

  const cart = useCart(products, cartKey);
  const { channels, release } = useChannels();
  const first = useProvider('v1', providers.v1, true);
  const second = useProvider('v2', providers.v2, !lazyAurora || mode !== 'v1');
  const ready = lazyAurora || !!(first && second);
  const v1 = first ?? emerald;
  const v2 = second ?? v1;
  const error = lazyAurora
    ? mode !== 'v1' && second === null
      ? 'Aurora Precision v2.0 is unavailable. Using v1.4.'
      : mode !== 'v2' && first === null
        ? 'Obsidian Emerald is unavailable. Using built-in v1.4 styles.'
        : ''
    : first === null || second === null
      ? 'Design system unavailable. Using built-in v1.4 styles.'
      : '';

  function kit(region?: Region) {
    const version =
      mode === 'split' ? (region && channels[region] !== 'Production' ? 'v2' : 'v1') : mode;
    return ready ? (version === 'v1' ? v1 : v2) : emerald;
  }
  const host = kit();
  const catalog = kit('catalog'),
    product = kit('product'),
    checkout = kit('checkout'),
    account = kit('account');
  function compose() {
    setInspect(true);
    if (ready) setMode('split');
  }
  return (
    <div className="page" id="top" data-inspect={inspect ? '' : undefined} data-ds={host.version}>
      <Labels value={{ bundler, inspect: typeof inspector === 'function' ? setConfig : undefined }}>
        <header className="remote flush" data-region="host">
          <Tag name="host" version={host.version} />
          <StoreToolbar
            logo={<StoreLogo src={logo} />}
            count={cart.count}
            inspect={inspect}
            onInspect={setInspect}
            mode={mode}
            onMode={setMode}
            onConfig={() => setConfig('host')}
            disabled={!ready}
          />
          {lazyAurora && (
            <span className="vh" aria-live="polite">
              {mode === 'split'
                ? `Split · ${first?.name} · ${second?.name}`
                : (mode === 'v1' ? first : second)?.name}
            </span>
          )}
          {error && (
            <p className="none" role="alert">
              {error}
            </p>
          )}
        </header>

        <Remote name="catalog" className="hero flush" ui={catalog}>
          <Hero product={products[0]} compose={compose} ui={catalog} />
        </Remote>
        <div className="body">
          <main className="main">
            <Remote name="catalog" id="products" ui={catalog}>
              <Catalog
                products={products}
                open={setSelected}
                category={category}
                setCategory={setCategory}
                ui={catalog}
              />
            </Remote>
            <Remote name="product" className="recs" ui={product}>
              <Recommendations products={recommended} open={setSelected} ui={product} />
            </Remote>
          </main>
          <aside className="rail">
            <Remote name="checkout" id="cart" className="panel" ui={checkout}>
              <Checkout {...cart} ui={checkout} />
            </Remote>
            <Remote name="account" id="account" className="panel" ui={account}>
              <Account
                channels={channels}
                ui={account}
                release={(name, channel) => {
                  release(name, channel);
                  if (ready) setMode('split');
                }}
              />
            </Remote>
          </aside>
        </div>
        <Remote name="catalog" id="campaign" className="campaign" ui={catalog}>
          <Campaign group={campaign} portrait={products[2].looks[0]} />
        </Remote>

        <StoreFooter
          tag={<Tag name="host" version={host.version} />}
          logo={<StoreLogo src={logo} />}
          source={source}
          compose={compose}
          setCategory={setCategory}
        />
        {config &&
          (typeof inspector === 'function' ? (
            inspector(config, () => setConfig(undefined))
          ) : (
            <Dialog title="Federation config" close={() => setConfig(undefined)}>
              {inspector}
              <p>
                Split uses v1.4 for Production and v2.0 for Canary and Preview. Manage these demo
                channels under Account.
              </p>
            </Dialog>
          ))}
        {selected && (
          <Dialog title={selected.name} close={() => setSelected(undefined)}>
            <Remote name="product" ui={product}>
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
      </Labels>
    </div>
  );
}
