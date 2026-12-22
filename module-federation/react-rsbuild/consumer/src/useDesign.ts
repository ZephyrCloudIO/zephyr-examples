import { useEffect, useState } from 'react';
import { Button, Card } from '../../shared/components';
import type { Kit, Version } from '../../shared/contracts';

const fallback: Kit = { version: 'v1', name: 'Built-in v1.4', Button, Card };
const providers = {
  v1: () => import('rsbuild_emerald/design'),
  v2: () => import('rsbuild_aurora/design'),
};

function useProvider(version: Version, enabled: boolean) {
  const [kit, setKit] = useState<Kit | null>();
  useEffect(() => {
    if (!enabled || kit !== undefined) return;
    let active = true;
    providers[version]()
      .then(({ default: design }) => {
        if (design.version !== version) throw new Error('Unexpected provider version');
        if (active) setKit(design);
      })
      .catch(() => {
        if (active) setKit(null);
      });
    return () => {
      active = false;
    };
  }, [version, enabled, kit]);
  return kit;
}

export function useDesign(mode: Version | 'split') {
  const emerald = useProvider('v1', true);
  const aurora = useProvider('v2', mode !== 'v1');
  const v1 = emerald ?? fallback;
  const error =
    mode !== 'v1' && aurora === null
      ? 'Aurora Precision v2.0 is unavailable. Using v1.4.'
      : mode !== 'v2' && emerald === null
        ? 'Obsidian Emerald is unavailable. Using built-in v1.4 styles.'
        : '';
  return { kits: { v1, v2: aurora ?? v1 }, error };
}
