import { useChannels } from '@repo/ui/channels';
import { renderRemote, ui } from '@repo/ui/standalone';
import Account from './Account';

export default function App() {
  const channels = useChannels();
  return (
    <section className="panel">
      <Account ui={ui} {...channels} />
    </section>
  );
}
renderRemote('Account · Turborepo', <App />);
