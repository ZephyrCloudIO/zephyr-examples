import {
  createRootRoute,
  createRoute,
  createRouter,
  Link,
  notFound,
  useLocation,
  useRouter,
  type RouterHistory,
  type RouteComponent,
} from '@tanstack/react-router';
import { createContext, use, type ComponentType } from 'react';
import {
  Button,
  Card,
  Dialog,
  type CheckoutProps,
  type DetailProps,
  type Kit,
  type RecommendationsProps as CatalogProps,
  type Region,
  type useCart,
} from 'zephyr-examples-storefront/react';
import { products } from 'zephyr-examples-storefront/catalog';
import { Remote } from './Remote';

export const v1: Kit = { version: 'v1', Button, Card };
export const CartContext = createContext<ReturnType<typeof useCart> | null>(null);
export const KitContext = createContext<(region: Region) => Kit>(() => v1);

type View<Props> = ComponentType<Props> & { preload?: () => Promise<void> | undefined };

type Routes = {
  Layout: RouteComponent;
  Home: RouteComponent;
  Catalog: View<CatalogProps>;
  ProductDetail: View<DetailProps>;
  Checkout: View<CheckoutProps>;
};

export function createStoreRouter(
  { Layout, Home, Catalog, ProductDetail, Checkout }: Routes,
  history?: RouterHistory
) {
  const root = createRootRoute({
    component: Layout,
    validateSearch: (
      search: Record<string, unknown>
    ): { category?: string; q?: string; sort?: number } => ({
      category: typeof search.category === 'string' ? search.category : undefined,
      q: typeof search.q === 'string' ? search.q : undefined,
      sort: search.sort === 1 || search.sort === -1 ? search.sort : undefined,
    }),
    notFoundComponent: () => (
      <section className="none">
        <h1>Page not found</h1>
        <Link to="/products">Back to products</Link>
      </section>
    ),
  });

  const home = createRoute({ getParentRoute: () => root, path: '/', component: Home });
  const list = createRoute({
    getParentRoute: () => root,
    path: '/products',
    loader: async () => {
      await Catalog.preload?.();
    },
    component: function ProductsRoute() {
      const ui = use(KitContext)('catalog');
      const navigate = list.useNavigate();
      return (
        <main className="route">
          <Remote route name="catalog" id="products" version={ui.version}>
            <h1 className="display">Shop the Drop</h1>
            <Catalog
              ui={ui}
              products={products}
              open={product =>
                navigate({ to: '/products/$productId', params: { productId: product.id } })
              }
            />
          </Remote>
        </main>
      );
    },
  });
  const detail = createRoute({
    getParentRoute: () => root,
    path: '/products/$productId',
    beforeLoad: ({ params }) => {
      const product = products.find(item => item.id === params.productId);
      if (!product) throw notFound();
      return { product };
    },
    loader: async () => {
      await ProductDetail.preload?.();
    },
    component: function DetailRoute() {
      const { product } = detail.useRouteContext();
      const cart = use(CartContext)!;
      const ui = use(KitContext)('product');
      const navigate = detail.useNavigate();
      const router = useRouter();
      const quickView = useLocation({ select: location => location.state.quickView });
      const content = (
        <Remote route name="product" version={ui.version}>
          <ProductDetail
            key={product.id}
            product={product}
            ui={ui}
            add={(item, option) => {
              cart.add(item, option);
              if (quickView) {
                void navigate({ to: '/', hash: 'cart', search: true, replace: true });
              } else {
                void navigate({ to: '/checkout' });
              }
            }}
          />
        </Remote>
      );
      // Landing-page clicks open a route-backed dialog. Direct links render a full page.
      if (quickView)
        return (
          <>
            <Home />
            <Dialog title={product.name} close={() => router.history.back()}>
              {content}
            </Dialog>
          </>
        );
      return (
        <main className="route single">
          <Link to="/products">← Back to products</Link>
          <h1 className="display">{product.name}</h1>
          {content}
        </main>
      );
    },
  });
  const checkout = createRoute({
    getParentRoute: () => root,
    path: '/checkout',
    loader: async () => {
      await Checkout.preload?.();
    },
    component: function CheckoutRoute() {
      const cart = use(CartContext)!;
      const ui = use(KitContext)('checkout');
      return (
        <main className="route single">
          <Remote route name="checkout" id="cart" className="panel" version={ui.version}>
            <Checkout {...cart} ui={ui} />
          </Remote>
          <Link to="/products">Continue shopping →</Link>
        </main>
      );
    },
  });

  return createRouter({
    routeTree: root.addChildren([home, list, detail, checkout]),
    history,
    scrollRestoration: true,
    defaultPreload: 'intent',
    defaultPendingComponent: () => <p role="status">Loading page…</p>,
    defaultErrorComponent: function RouteError({ reset }) {
      const path = useLocation({ select: location => location.pathname });
      async function retry() {
        const view =
          path === '/checkout' ? Checkout : path === '/products' ? Catalog : ProductDetail;
        await view.preload?.();
        reset();
      }
      return (
        <div role="alert">
          Page unavailable. <button onClick={retry}>Retry</button>
        </div>
      );
    },
  });
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createStoreRouter>;
  }
  interface HistoryState {
    quickView?: boolean;
  }
}
