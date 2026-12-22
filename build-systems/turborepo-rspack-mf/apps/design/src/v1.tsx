import { Button, Card } from '@repo/ui/components';
import type { Kit } from '@repo/ui/contracts';
import { emerald } from '@repo/ui/tokens';

export default { version: 'v1', tokens: emerald, Button, Card } satisfies Kit;

export const deployment = new URL(__webpack_public_path__, document.baseURI).origin;
