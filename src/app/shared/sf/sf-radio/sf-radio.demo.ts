import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { sfCatalogOptions } from '../sf-demo';
import { SfRadioGroupComponent, SfRadioGroupOptions, SfRadioItem } from './sf-radio';

const ITEMS: readonly SfRadioItem[] = [
  { value: 'draft', label: 'ร่าง' },
  { value: 'review', label: 'รอตรวจ' },
  { value: 'done', label: 'เสร็จ' },
];

@Component({
  selector: 'app-sf-radio-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfRadioGroupComponent],
  template: `
    <app-sf-radio-group
      [items]="items"
      [value]="value()"
      name="status"
      [options]="options()"
      (valueChange)="value.set($event)"
    />
    <p class="fine">สถานะ: {{ value() }}</p>
  `,
  styles: `
    .fine { margin: 8px 0 0; }
  `,
})
export class SfRadioDemo {
  protected readonly options = sfCatalogOptions<SfRadioGroupOptions>();
  protected readonly items = ITEMS;
  protected readonly value = signal('review');
}
