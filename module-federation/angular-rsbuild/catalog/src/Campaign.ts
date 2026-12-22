import { Component } from '@angular/core';
import { StoreRegion } from '../../shared/region';
export { entry } from '../../shared/entry';

@Component({
  selector: 'store-campaign',
  template: `
    @let campaign = store().campaign;
    @let portrait = store().products[2]!.looks[0]!;
    <img loading="lazy" [src]="campaign.src" [alt]="campaign.alt" />
    <div>
      <figure><img loading="lazy" [src]="portrait.src" [alt]="portrait.alt" /></figure>
      <h2 class="display">Push to prod.<br />Pull up at six.</h2>
      <p>The court is cracked. The lights still work. Meet us there after the last deploy.</p>
    </div>
  `,
})
export class Campaign extends StoreRegion {}
