import { useEffect, useState } from 'react';
import { local, readConfig } from './deployments';

export function Config() {
  const [config, setConfig] = useState();
  useEffect(() => {
    readConfig()
      .then(setConfig)
      .catch(() => setConfig(null));
  }, []);

  return (
    <>
      <p>Webpack host · {local ? 'Development entries' : 'Zephyr deployments'}</p>
      {config === null ? (
        <p role="alert">Could not load the Zephyr manifest.</p>
      ) : (
        <pre>{config ? JSON.stringify(config, null, 2) : 'Loading configuration…'}</pre>
      )}
    </>
  );
}
