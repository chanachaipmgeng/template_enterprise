import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { sfCatalogOptions, sfCatalogPick } from '../sf-demo';
import { SfCheckboxComponent, SfCheckboxOptions } from './sf-checkbox';
import { SfCheckboxGroupComponent, SfCheckboxItem } from './sf-checkbox-group';

const ITEMS: readonly SfCheckboxItem[] = [
  { value: 'mail', label: 'อีเมล' },
  { value: 'app', label: 'ในแอป' },
  { value: 'sms', label: 'ข้อความ' },
];

@Component({
  selector: 'app-sf-checkbox-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfCheckboxComponent, SfCheckboxGroupComponent],
  template: `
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
    <p class="fine">เลือกอยู่: {{ checked() ? 'ใช่' : 'ไม่' }} · กลุ่ม: {{ selected().join(', ') || 'ไม่มี' }}</p>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 12px; }
    .fine { margin: 0; }
  `,
})
export class SfCheckboxDemo {
  protected readonly options = sfCatalogOptions<SfCheckboxOptions>();
  protected readonly orientation = sfCatalogPick('orientation', 'vertical');
  protected readonly items = ITEMS;
  protected readonly checked = signal(true);
  protected readonly selected = signal<string[]>(['mail']);
}
