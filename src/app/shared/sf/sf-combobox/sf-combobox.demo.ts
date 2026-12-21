import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOptions } from '../sf-demo';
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
  imports: [SfComboBoxComponent, CatalogVariants, CatalogVariant],
  providers: SF_DROPDOWN_VIRTUAL_PROVIDERS,
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ปกติ">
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
      </app-catalog-variant>
      <app-catalog-variant label="เส้นขอบ · เลือกจากรายการ">
        <div class="field">
          <app-sf-combobox
            [data]="statuses"
            [fields]="flatFields"
            [value]="listed()"
            placeholder="เลือกจากรายการเท่านั้น"
            cssClass="e-outline"
            [allowCustom]="false"
            [allowFiltering]="true"
            [filterType]="'Contains'"
            [showClearButton]="true"
            (valueChange)="listed.set($event)"
          />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="อ่านอย่างเดียว · ปิดใช้">
        <div class="row">
          <div class="field">
            <app-sf-combobox
              [data]="statuses"
              [fields]="flatFields"
              value="review"
              placeholder="อ่านอย่างเดียว"
              [readOnly]="true"
              [allowCustom]="false"
              [showClearButton]="false"
            />
          </div>
          <div class="field">
            <app-sf-combobox
              [data]="statuses"
              [fields]="flatFields"
              value="done"
              placeholder="ปิดใช้"
              [disabled]="true"
              [showClearButton]="false"
            />
          </div>
        </div>
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .field { max-width: 360px; }
    .row { display: flex; flex-wrap: wrap; gap: var(--space-3); }
    .row .field { flex: 1 1 200px; }
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfComboBoxCatalogDemo {
  protected readonly fields = { text: 'text', value: 'id', groupBy: 'group' };
  protected readonly flatFields = { text: 'text', value: 'id' };
  protected readonly itemTemplate = '<span>${text}</span><span style="float:right;opacity:.55">${id}</span>';
  protected readonly statuses = STATUSES;
  protected readonly value = signal('doing');
  protected readonly listed = signal('review');
  protected readonly options = sfCatalogOptions<SfComboBoxOptions>();
  protected readonly rows = computed(() => (this.options().enableVirtualization ? VIRTUAL_STATUSES : STATUSES));
}
