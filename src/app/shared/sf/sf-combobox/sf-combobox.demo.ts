import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SF_DROPDOWN_VIRTUAL_PROVIDERS, SfComboBoxComponent, type SfComboBoxOptions } from './sf-combobox';

interface StatusRow {
  id: string;
  text: string;
  group: string;
}

const STATUSES: StatusRow[] = [
  { id: 'draft', text: 'ร่าง', group: 'เปิด' },
  { id: 'doing', text: 'กำลังทำ', group: 'เปิด' },
  { id: 'review', text: 'รอตรวจ', group: 'เปิด' },
  { id: 'done', text: 'เสร็จ', group: 'ปิด' },
  { id: 'hold', text: 'ระงับ', group: 'ปิด' },
];

const VIRTUAL_STATUSES: StatusRow[] = Array.from({ length: 80 }, (_, index) => {
  const n = index + 1;
  return { id: `item-${n}`, text: `รายการ ${n}`, group: n % 2 === 0 ? 'คู่' : 'คี่' };
});

@Component({
  selector: 'app-sf-combobox-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfComboBoxComponent],
  providers: SF_DROPDOWN_VIRTUAL_PROVIDERS,
  template: `
    <div class="field">
      <app-sf-combobox
        [data]="rows()"
        [fields]="fields"
        [value]="value()"
        placeholder="เลือกหรือพิมพ์สถานะ"
        [allowCustom]="true"
        [allowFiltering]="true"
        [autofill]="true"
        [groupBy]="'group'"
        [itemTemplate]="itemTemplate"
        [options]="options()"
        (valueChange)="value.set($event)"
      />
    </div>
    <p class="fine">ค่า: {{ value() || 'ยังไม่เลือก' }}</p>
  `,
  styles: `
    .field { max-width: 320px; }
    .fine { margin: 8px 0 0; }
  `,
})
export class SfComboBoxCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly fields = { text: 'text', value: 'id', groupBy: 'group' };
  protected readonly itemTemplate = '<span>${text}</span><span style="float:right;opacity:.55">${id}</span>';
  protected readonly value = signal('doing');
  protected readonly options = computed(() => this.ctx.options() as SfComboBoxOptions);
  protected readonly rows = computed(() => (this.options().enableVirtualization ? VIRTUAL_STATUSES : STATUSES));
}
