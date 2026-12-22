import { useState } from 'react';

export function useChannels() {
  const [channels, setChannels] = useState({
    catalog: 'Production',
    product: 'Canary',
    checkout: 'Production',
    account: 'Preview',
  });
  function release(region, channel) {
    setChannels(prev => ({ ...prev, [region]: channel }));
  }
  return { channels, release };
}
