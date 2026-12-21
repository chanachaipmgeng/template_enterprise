import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOptions } from '../sf-demo';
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
  imports: [SfDropdownComponent, CatalogVariants, CatalogVariant],
  providers: SF_DROPDOWN_VIRTUAL_PROVIDERS,
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ปกติ">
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
      </app-catalog-variant>
      <app-catalog-variant label="กรองแบบมีคำ · เส้นขอบ">
        <div class="field">
          <app-sf-dropdown
            [data]="statuses"
            [fields]="flatFields"
            [value]="filtered()"
            placeholder="กรองสถานะ"
            cssClass="e-outline"
            [allowFiltering]="true"
            [filterType]="'Contains'"
            [showClearButton]="true"
            [disabledField]="'disabled'"
            (valueChange)="filtered.set($event)"
          />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="อ่านอย่างเดียว · ปิดใช้">
        <div class="row">
          <div class="field">
            <app-sf-dropdown
              [data]="statuses"
              [fields]="flatFields"
              value="review"
              placeholder="อ่านอย่างเดียว"
              [readOnly]="true"
              [disabledField]="'disabled'"
            />
          </div>
          <div class="field">
            <app-sf-dropdown
              [data]="statuses"
              [fields]="flatFields"
              value="done"
              placeholder="ปิดใช้"
              [disabled]="true"
              [disabledField]="'disabled'"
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
export class SfDropdownCatalogDemo {
  protected readonly fields = { text: 'text', value: 'id', groupBy: 'group', disabled: 'disabled' };
  protected readonly flatFields = { text: 'text', value: 'id', disabled: 'disabled' };
  protected readonly itemTemplate = '<span>${text}</span><span style="float:right;opacity:.55">${id}</span>';
  protected readonly statuses = STATUSES;
  protected readonly value = signal('draft');
  protected readonly filtered = signal('doing');
  protected readonly options = sfCatalogOptions<SfDropdownOptions>();
  protected readonly rows = computed(() => (this.options().enableVirtualization ? VIRTUAL_STATUSES : STATUSES));
}
