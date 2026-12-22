import Shop from '../../shared/Shop';
import { useCart } from '../../shared/cart';
import logo from '../../shared/zephyr.svg';
import Catalog from './Catalog';
import ProductDetail from './ProductDetail';
import Checkout from './Checkout';

export default function App() {
  const cart = useCart();
  return (
    <div className="page" data-inspect>
      <header className="top">
        <h1 className="logo">
          <span>
            <img src={logo} alt="" />
          </span>
          Store remote · Webpack
        </h1>
        <a className="pill" href="#cart">
          Cart <span className="count">{cart.count}</span>
        </a>
      </header>
      <Shop Catalog={Catalog} ProductDetail={ProductDetail} Checkout={Checkout} cart={cart} />
    </div>
  );
}
