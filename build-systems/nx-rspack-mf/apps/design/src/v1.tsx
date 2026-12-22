import { emerald } from '@store/ui/tokens';
import { Button, Card } from '@store/ui/components';
import type { Kit } from '@store/ui/contracts';

export default { version: 'v1', tokens: emerald, Button, Card } satisfies Kit;

export const deployment = new URL(__webpack_public_path__, document.baseURI).origin;
