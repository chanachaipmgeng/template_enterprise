import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SF_DROPDOWN_VIRTUAL_PROVIDERS, SfDropdownComponent, type SfDropdownOptions } from './sf-dropdown';

interface StatusRow {
  id: string;
  text: string;
  group: string;
  disabled: boolean;
}

const STATUSES: StatusRow[] = [
  { id: 'draft', text: 'ร่าง', group: 'เปิด', disabled: false },
  { id: 'doing', text: 'กำลังทำ', group: 'เปิด', disabled: false },
  { id: 'review', text: 'รอตรวจ', group: 'เปิด', disabled: false },
  { id: 'done', text: 'เสร็จ', group: 'ปิด', disabled: false },
  { id: 'hold', text: 'ระงับ', group: 'ปิด', disabled: true },
];

const VIRTUAL_STATUSES: StatusRow[] = Array.from({ length: 80 }, (_, index) => {
  const n = index + 1;
  return {
    id: `item-${n}`,
    text: `รายการ ${n}`,
    group: n % 2 === 0 ? 'คู่' : 'คี่',
    disabled: n % 17 === 0,
  };
});

@Component({
  selector: 'app-sf-dropdown-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfDropdownComponent],
  providers: SF_DROPDOWN_VIRTUAL_PROVIDERS,
  template: `
    <div class="field">
      <app-sf-dropdown
        [data]="rows()"
        [fields]="fields"
        [value]="value()"
        placeholder="เลือกสถานะ"
        [allowFiltering]="true"
        [showClearButton]="true"
        [groupBy]="'group'"
        [disabledField]="'disabled'"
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
export class SfDropdownCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly fields = { text: 'text', value: 'id', groupBy: 'group', disabled: 'disabled' };
  protected readonly itemTemplate = '<span>${text}</span><span style="float:right;opacity:.55">${id}</span>';
  protected readonly value = signal('draft');
  protected readonly options = computed(() => this.ctx.options() as SfDropdownOptions);
  protected readonly rows = computed(() => (this.options().enableVirtualization ? VIRTUAL_STATUSES : STATUSES));
}
