import { Component, input } from '@angular/core';
import type { Kit, Photo, Product } from './contracts.js';
import type { Store } from './store.js';

@Component({
  selector: 'store-button',
  template: `<button class="btn" [class.main]="primary()" (click)="action()()">
    {{ label() }}
  </button>`,
})
export class Button {
  readonly action = input.required<() => void>();
  readonly label = input.required<string>();
  readonly primary = input(false);
}

@Component({
  selector: 'store-card',
  templateUrl: './card.html',
})
export class Card {
  readonly store = input.required<Store>();
  readonly product = input.required<Product>();
  readonly photo = input.required<Photo>();
}

const tokens = {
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

export const fallback: Kit = { version: 'v1', tokens, Button, Card };

@Component({
  selector: 'aurora-card',
  host: { class: 'aurora-card' },
  templateUrl: './card.html',
})
export class AuroraCard extends Card {}

@Component({
  selector: 'aurora-button',
  template: `
    <button class="btn" [class.main]="primary()" (click)="action()()">
      {{ label() }}<span aria-hidden="true"> ↗</span>
    </button>
  `,
})
export class AuroraButton extends Button {}

const auroraTokens = {
  '--bg': '#0b0e14',
  '--text': '#fafafa',
  '--deep': '#0b1120',
  '--surface': '#0f172a',
  '--raised': '#17213a',
  '--line': '#38bdf84d',
  '--soft': '#a3b1c6',
  '--accent': '#38bdf8',
  '--accent-text': '#38bdf8',
  '--action': 'linear-gradient(120deg, #22d3ee, #818cf8)',
  '--on-action': '#071022',
  '--tint': '#38bdf81a',
  '--card-r': '4px',
  '--btn-r': '999px',
  '--field-r': '4px',
};

export const aurora: Kit = {
  version: 'v2',
  tokens: auroraTokens,
  Button: AuroraButton,
  Card: AuroraCard,
};
