import { createRoot } from 'react-dom/client';
import App from './App';
import '../../shared/store.css';
import { local, setLocalEntries } from './deployments';

async function start() {
  if (local) {
    try {
      await setLocalEntries();
    } catch (error) {
      console.warn('Could not set local store remotes.', error);
    }
  }
  createRoot(document.getElementById('root')).render(<App />);
}

start();
