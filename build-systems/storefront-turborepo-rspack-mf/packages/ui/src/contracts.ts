import type { CSSProperties } from 'react';
import type { Kit as BaseKit } from 'zephyr-examples-storefront/react';

export type * from 'zephyr-examples-storefront/react';

export type Tokens = CSSProperties & Record<`--${string}`, string>;
export type Kit = BaseKit & { tokens: Tokens };
