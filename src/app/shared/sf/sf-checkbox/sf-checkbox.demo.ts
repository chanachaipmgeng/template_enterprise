import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOptions, sfCatalogPick } from '../sf-demo';
import { SfCheckboxComponent, SfCheckboxOptions } from './sf-checkbox';
import { SfCheckboxGroupComponent, SfCheckboxItem } from './sf-checkbox-group';

const ITEMS: readonly SfCheckboxItem[] = [
  { value: 'mail', label: 'อีเมล' },
  { value: 'app', label: 'ในแอป' },
  { value: 'sms', label: 'ข้อความ' },
];

const MIXED: readonly SfCheckboxItem[] = [
  { value: 'mail', label: 'อีเมล' },
  { value: 'app', label: 'ในแอป', disabled: true },
  { value: 'sms', label: 'ข้อความ' },
];

@Component({
  selector: 'app-sf-checkbox-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfCheckboxComponent, SfCheckboxGroupComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ปกติ">
        <div class="stack">
          <app-sf-checkbox
            label="รับทราบรายการ"
            [checked]="checked()"
            [options]="options()"
            (checkedChange)="checked.set($event)"
          />
          <app-sf-checkbox-group
            [items]="items"
            [value]="selected()"
            [orientation]="orientation() === 'horizontal' ? 'horizontal' : 'vertical'"
            name="notify"
            (valueChange)="selected.set($event)"
          />
        </div>
        <p class="fine">เลือกอยู่: {{ checked() ? 'ใช่' : 'ไม่' }} · กลุ่ม: {{ selected().join(', ') || 'ไม่มี' }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="ติ๊กแล้ว · ไม่แน่ใจ · ปิดใช้">
        <div class="row">
          <app-sf-checkbox label="ติ๊กแล้ว" [checked]="true" />
          <app-sf-checkbox label="ไม่แน่ใจ" [indeterminate]="true" />
          <app-sf-checkbox label="ปิดใช้" [checked]="true" [disabled]="true" />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="กลุ่มแนวนอน">
        <app-sf-checkbox-group
          [items]="items"
          [value]="horizontal()"
          orientation="horizontal"
          name="notify-h"
          (valueChange)="horizontal.set($event)"
        />
      </app-catalog-variant>
      <app-catalog-variant label="กลุ่มแนวตั้ง">
        <app-sf-checkbox-group
          [items]="mixed"
          [value]="vertical()"
          orientation="vertical"
          name="notify-v"
          (valueChange)="vertical.set($event)"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .stack { display: flex; flex-direction: column; gap: var(--space-3); }
    .row { display: flex; flex-wrap: wrap; gap: var(--space-4); }
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfCheckboxDemo {
  protected readonly options = sfCatalogOptions<SfCheckboxOptions>();
  protected readonly orientation = sfCatalogPick('orientation', 'vertical');
  protected readonly items = ITEMS;
  protected readonly mixed = MIXED;
  protected readonly checked = signal(true);
  protected readonly selected = signal<string[]>(['mail']);
  protected readonly horizontal = signal<string[]>(['mail', 'sms']);
  protected readonly vertical = signal<string[]>(['mail']);
}
