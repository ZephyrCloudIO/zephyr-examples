import { useState } from 'react';
import type { Channel, Channels, Region } from 'zephyr-examples-storefront/react';

export function useChannels() {
  const [channels, setChannels] = useState<Channels>({
    catalog: 'Production',
    product: 'Canary',
    checkout: 'Production',
    account: 'Preview',
  });
  function release(region: Region, channel: Channel) {
    setChannels((prev) => ({ ...prev, [region]: channel }));
  }
  return { channels, release };
}
