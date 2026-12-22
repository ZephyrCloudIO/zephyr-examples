import { useEffect, useState } from 'react';
import type { Kit, Version } from '../../shared/contracts';

export const labels = { v1: 'v1.4', v2: 'v2.0' };
const providers = {
  v1: () => import('rsbuild_emerald/design'),
  v2: () => import('rsbuild_aurora/design'),
};

export function useDesign() {
  const [requested, setRequested] = useState<Version>('v1');
  const [ui, setUI] = useState<Kit>();
  const [failed, setFailed] = useState<Version>();

  useEffect(() => {
    let active = true;
    providers[requested]()
      .then(({ default: kit }) => {
        if (kit.version !== requested) throw new Error('Unexpected provider version');
        if (active) setUI(kit);
      })
      .catch(() => {
        if (active) setFailed(requested);
      });
    return () => {
      active = false;
    };
  }, [requested]);

  return {
    ui,
    status: failed
      ? `Could not load ${labels[failed]}. Select another version or reload the page.`
      : ui?.version !== requested
        ? `Loading ${labels[requested]}…`
        : '',
    select(version: Version) {
      if (version === requested) return;
      setFailed(undefined);
      setRequested(version);
    },
  };
}
