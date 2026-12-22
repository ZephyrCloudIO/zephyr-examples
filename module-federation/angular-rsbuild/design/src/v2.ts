import { Component } from '@angular/core';
import { Button, Card } from '../../shared/components';
import type { Kit } from '../../shared/contracts';
export { entry } from '../../shared/entry';

@Component({
  selector: 'aurora-button',
  template: `
    <button class="btn" [class.main]="primary()" (click)="action()()">
      {{ label() }}<span aria-hidden="true"> ↗</span>
    </button>
  `,
})
export class AuroraButton extends Button {}

@Component({
  selector: 'aurora-card',
  host: { class: 'aurora-card' },
  templateUrl: '../../shared/card.html',
})
export class AuroraCard extends Card {}

const tokens = {
  '--bg': '#0b0e14',
  '--text': '#fafafa',
  '--deep': '#0b1120',
  '--surface': '#0f172a',
  '--raised': '#17213a',
  '--line': '#38bdf84d',
  '--hair': '#38bdf840',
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

export const kit: Kit = { version: 'v2', tokens, Button: AuroraButton, Card: AuroraCard };
