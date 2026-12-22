import { renderRemote, ui } from "@store/gear/standalone";
import { useCart } from "@store/gear/cart";
import Checkout from "./Checkout";

function App() {
  const cart = useCart();
  return (
    <section className="panel">
      <Checkout ui={ui} {...cart} />
    </section>
  );
}
renderRemote("Checkout · Vite+", <App />);
