import { renderRemote, ui } from '../../shared/standalone';
import { useChannels } from '../../shared/channels';
import Account from './Account';

export default function App() {
  const channels = useChannels();
  return (
    <section className="panel">
      <Account ui={ui} {...channels} />
    </section>
  );
}
renderRemote('Account · Rsbuild', <App />);
