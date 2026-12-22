import { renderRemote, ui } from "@store/gear/standalone";
import { useChannels } from "@store/gear/channels";
import Account from "./Account";

export default function App() {
  const channels = useChannels();
  return (
    <section className="panel">
      <Account ui={ui} {...channels} />
    </section>
  );
}
renderRemote("Account · Vite+", <App />);
