import type { CSSProperties } from 'react';
import { type Kit as BaseKit, Button, Card } from 'zephyr-examples-storefront/react';

export type Tokens = CSSProperties & Record<`--${string}`, string>;
export type Kit = BaseKit & { tokens: Tokens };

export const emerald: Tokens = {
  '--bg': '#09090b',
  '--deep': '#010101',
  '--surface': '#111114',
  '--raised': '#18181b',
  '--line': '#27272a',
  '--hair': '#ffffff14',
  '--text': '#fafafa',
  '--soft': '#a1a1aa',
  '--accent': '#10b981',
  '--accent-text': '#34d399',
  '--action': '#10b981',
  '--on-action': '#04130d',
  '--tint': '#10b9811a',
  '--card-r': '14px',
  '--btn-r': '8px',
  '--field-r': '8px',
};

export const v1: Kit = { version: 'v1', tokens: emerald, Button, Card };
