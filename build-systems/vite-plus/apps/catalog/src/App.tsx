import { Checkout, useCart } from "@store/gear";
import Catalog from "./Catalog";

export default function App() {
  const cart = useCart();
  return (
    <div className="page">
      <header className="top">
        <h1>Catalog · Vite+</h1>
        <a className="pill" href="#cart">
          Cart <span className="count">{cart.count}</span>
        </a>
      </header>
      <div className="body">
        <main>
          <Catalog add={cart.add} />
        </main>
        <aside className="panel" id="cart">
          <Checkout {...cart} />
        </aside>
      </div>
    </div>
  );
}
