import { NgComponentOutlet } from '@angular/common';
import { Component, ElementRef, viewChild } from '@angular/core';
import { regions, type Channel, type Region } from '../../shared/contracts';
import { StoreRegion } from '../../shared/region';
export { entry } from '../../shared/entry';

@Component({
  selector: 'store-account',
  imports: [NgComponentOutlet],
  template: `
    <div class="who">
      <i>AP</i>
      <div><b>Ada Park</b><br /><small>Developer account</small></div>
    </div>
    <h2>Release channels</h2>
    @for (region of regions; track region) {
      <div class="chan" [attr.data-region]="region">
        <code>{{ region }}</code>
        <span [class]="store().channels()[region].toLowerCase()">{{ store().channels()[region] }}</span>
      </div>
    }
    <p>Simulate a release for one remote without rebuilding the host.</p>
    <ng-container *ngComponentOutlet="ui().Button; inputs: { label: 'Manage channels', action: manage }" />
    <dialog #channels aria-labelledby="release-title">
      <div class="row">
        <h2 id="release-title">Release channel demo</h2>
        <button class="close" aria-label="Close" (click)="channels.close()">×</button>
      </div>
      <p>Production uses v1.4. Canary and Preview use v2.0 in Split mode. Changes only affect this page.</p>
      @for (region of regions; track region) {
        <label class="row">
          {{ region }}
          <select #select class="sort" [attr.aria-label]="region" [value]="store().channels()[region]"
            (change)="release(region, select.value)">
            <option>Production</option>
            <option>Canary</option>
            <option>Preview</option>
          </select>
        </label>
      }
    </dialog>
  `,
})
export class Account extends StoreRegion {
  readonly regions = regions;
  readonly channels = viewChild.required<ElementRef<HTMLDialogElement>>('channels');
  readonly manage = () => this.channels().nativeElement.showModal();

  release(region: Region, channel: string) {
    this.store().release(region, channel as Channel);
  }
}
