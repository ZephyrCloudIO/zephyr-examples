import { createHashHistory, Link, Outlet, useNavigate } from '@tanstack/react-router';
import { mount } from '../../shared/mount';
import { createStoreRouter } from '../../shared/router';
import { v1 as ui } from '../../shared/components';
import { products } from '../../shared/products';
import Catalog from './Catalog';
import ProductDetail from '../../product/src/ProductDetail';
import Checkout from '../../checkout/src/Checkout';

// Preview hash links and cart behavior without a running host.
function Layout() {
  return (
    <div className="standalone remote" data-ds="v1">
      <h1>Catalog · Rsbuild</h1>
      <Link to="/products">Shop</Link> · <Link to="/checkout">Your cart</Link>
      <Outlet />
    </div>
  );
}

function Home() {
  const navigate = useNavigate();
  return (
    <Catalog
      products={products}
      ui={ui}
      open={product => {
        void navigate({ to: '/products/$productId', params: { productId: product.id } });
      }}
    />
  );
}

mount(createStoreRouter({ Layout, Home, Catalog, ProductDetail, Checkout }, createHashHistory()));
