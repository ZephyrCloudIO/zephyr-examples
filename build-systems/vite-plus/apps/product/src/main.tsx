import { products } from "zephyr-examples-storefront/catalog";
import { renderRemote, ui } from "@store/gear/standalone";
import { useCart } from "@store/gear/cart";
import ProductDetail from "./ProductDetail";

function App() {
  const cart = useCart();
  return (
    <section className="panel">
      <h2>{products[0].name}</h2>
      <ProductDetail ui={ui} product={products[0]} add={cart.add} />
      <p role="status">{cart.count} items in cart</p>
    </section>
  );
}
renderRemote("Product · Vite+", <App />);
