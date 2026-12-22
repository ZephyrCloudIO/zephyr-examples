import {
  createRootRoute,
  createRoute,
  createRouter,
  Link,
  notFound,
  type RouterHistory,
  type RouteComponent,
} from '@tanstack/react-router';
import { createContext, use, type ComponentType } from 'react';
import type { useCart } from './cart';
import type { CheckoutProps, DetailProps } from './contracts';
import { products } from './products';
import { Home, Layout } from './Store';

export const CartContext = createContext<ReturnType<typeof useCart> | null>(null);

type Routes = {
  ProductList: RouteComponent;
  ProductDetail: ComponentType<DetailProps>;
  Checkout: ComponentType<CheckoutProps>;
};

export function createStoreRouter(
  { ProductList, ProductDetail, Checkout }: Routes,
  history?: RouterHistory
) {
  const root = createRootRoute({
    component: function Root() {
      const cart = use(CartContext)!;
      return <Layout count={cart.count} standalone={!!history} />;
    },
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
    validateSearch: (
      search: Record<string, unknown>
    ): { category?: string; q?: string; sort?: number } => ({
      category: typeof search.category === 'string' ? search.category : undefined,
      q: typeof search.q === 'string' ? search.q : undefined,
      sort: search.sort === 1 || search.sort === -1 ? search.sort : undefined,
    }),
    component: ProductList,
  });
  const detail = createRoute({
    getParentRoute: () => root,
    path: '/products/$productId',
    beforeLoad: ({ params }) => {
      if (!products.some(product => product.id === params.productId)) throw notFound();
    },
    component: function DetailRoute() {
      const { productId } = detail.useParams();
      const cart = use(CartContext)!;
      const navigate = detail.useNavigate();
      return (
        <ProductDetail
          key={productId}
          productId={productId}
          add={(product, option) => {
            cart.add(product, option);
            void navigate({ to: '/checkout' });
          }}
        />
      );
    },
  });
  const checkout = createRoute({
    getParentRoute: () => root,
    path: '/checkout',
    component: function CheckoutRoute() {
      const cart = use(CartContext)!;
      return (
        <section className="checkout">
          <Checkout {...cart} />
          <Link to="/products">Continue shopping →</Link>
        </section>
      );
    },
  });

  return createRouter({
    routeTree: root.addChildren([home, list, detail, checkout]),
    history,
    scrollRestoration: true,
    defaultPendingMs: 100,
    defaultPendingComponent: () => (
      <p role="status" className="none">
        Loading store…
      </p>
    ),
    defaultErrorComponent: () => (
      <section className="none" role="alert">
        <h1>This part of the store is unavailable.</h1>
        <button onClick={() => window.location.reload()}>Try again</button>
      </section>
    ),
  });
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createStoreRouter>;
  }
}
