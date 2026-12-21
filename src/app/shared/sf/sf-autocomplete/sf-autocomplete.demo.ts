import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOptions } from '../sf-demo';
import { SF_DROPDOWN_VIRTUAL_PROVIDERS, SfAutoCompleteComponent, type SfAutoCompleteOptions } from './sf-autocomplete';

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
  selector: 'app-sf-autocomplete-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfAutoCompleteComponent, CatalogVariants, CatalogVariant],
  providers: SF_DROPDOWN_VIRTUAL_PROVIDERS,
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ปกติ">
        <div class="field">
          <app-sf-autocomplete
            [data]="rows()"
            [fields]="fields"
            [value]="value()"
            placeholder="พิมพ์เพื่อค้นสถานะ"
            [highlight]="true"
            [groupBy]="'group'"
            [itemTemplate]="itemTemplate"
            [options]="options()"
            (valueChange)="value.set($event)"
          />
        </div>
        <p class="fine">ค่า: {{ value() || 'ยังไม่เลือก' }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="เส้นขอบ · ปุ่มดรอปดาวน์">
        <div class="field">
          <app-sf-autocomplete
            [data]="statuses"
            [fields]="flatFields"
            [value]="popupValue()"
            placeholder="พิมพ์หรือเปิดรายการ"
            cssClass="e-outline"
            [showPopupButton]="true"
            [autofill]="true"
            [filterType]="'StartsWith'"
            [highlight]="true"
            (valueChange)="popupValue.set($event)"
          />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="อ่านอย่างเดียว · ปิดใช้">
        <div class="row">
          <div class="field">
            <app-sf-autocomplete
              [data]="statuses"
              [fields]="flatFields"
              value="review"
              placeholder="อ่านอย่างเดียว"
              [readOnly]="true"
              [showClearButton]="false"
            />
          </div>
          <div class="field">
            <app-sf-autocomplete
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
export class SfAutoCompleteCatalogDemo {
  protected readonly fields = { text: 'text', value: 'id', groupBy: 'group', disabled: 'disabled' };
  protected readonly flatFields = { text: 'text', value: 'id', disabled: 'disabled' };
  protected readonly itemTemplate = '<span>${text}</span><span style="float:right;opacity:.55">${id}</span>';
  protected readonly statuses = STATUSES;
  protected readonly value = signal('draft');
  protected readonly popupValue = signal('doing');
  protected readonly options = sfCatalogOptions<SfAutoCompleteOptions>();
  protected readonly rows = computed(() => (this.options().enableVirtualization ? VIRTUAL_STATUSES : STATUSES));
}
