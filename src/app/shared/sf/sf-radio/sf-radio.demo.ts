import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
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
  imports: [SfRadioGroupComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ปกติ">
        <app-sf-radio-group
          [items]="items"
          [value]="value()"
          name="status"
          [options]="options()"
          (valueChange)="value.set($event)"
        />
        <p class="fine">สถานะ: {{ value() }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="แนวนอน">
        <app-sf-radio-group
          [items]="items"
          [value]="rowValue()"
          name="status-row"
          orientation="horizontal"
          (valueChange)="rowValue.set($event)"
        />
      </app-catalog-variant>
      <app-catalog-variant label="ป้ายก่อน">
        <app-sf-radio-group
          [items]="items"
          [value]="beforeValue()"
          name="status-before"
          labelPosition="Before"
          (valueChange)="beforeValue.set($event)"
        />
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <app-sf-radio-group [items]="items" value="review" name="status-off" [disabled]="true" />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfRadioDemo {
  protected readonly options = sfCatalogOptions<SfRadioGroupOptions>();
  protected readonly items = ITEMS;
  protected readonly value = signal('review');
  protected readonly rowValue = signal('draft');
  protected readonly beforeValue = signal('done');
}
