import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOptions } from '../sf-demo';
import {
  SfMultiColumnComboBoxComponent,
  type SfMultiColumn,
  type SfMultiColumnComboBoxOptions,
} from './sf-multicolumn-combobox';

interface OfficeRow {
  code: string;
  name: string;
  region: string;
}

const OFFICES: OfficeRow[] = [
  { code: 'BK-01', name: 'กรุงเทพ', region: 'กลาง' },
  { code: 'CM-02', name: 'เชียงใหม่', region: 'เหนือ' },
  { code: 'KK-03', name: 'ขอนแก่น', region: 'อีสาน' },
  { code: 'SK-04', name: 'สงขลา', region: 'ใต้' },
  { code: 'CB-05', name: 'ชลบุรี', region: 'ตะวันออก' },
  { code: 'RY-06', name: 'ระยอง', region: 'ตะวันออก' },
];

const VIRTUAL_OFFICES: OfficeRow[] = Array.from({ length: 80 }, (_, index) => {
  const n = index + 1;
  const regions = ['กลาง', 'เหนือ', 'อีสาน', 'ใต้', 'ตะวันออก'];
  return { code: `OF-${String(n).padStart(2, '0')}`, name: `สำนักงาน ${n}`, region: regions[index % regions.length] };
});

const COLUMNS: SfMultiColumn[] = [
  { field: 'code', header: 'รหัส', width: 90 },
  { field: 'name', header: 'ชื่อ', width: 160 },
  { field: 'region', header: 'ภาค', width: 110 },
];

@Component({
  selector: 'app-sf-multicolumn-combobox-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfMultiColumnComboBoxComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ปกติ">
        <div class="field">
          <app-sf-multicolumn-combobox
            [data]="rows()"
            [columns]="columns"
            [fields]="fields"
            [value]="value()"
            placeholder="เลือกสำนักงาน"
            [allowFiltering]="true"
            [gridSettings]="gridSettings"
            [options]="options()"
            (valueChange)="value.set($event)"
          />
        </div>
        <p class="fine">ค่า: {{ value() || 'ยังไม่เลือก' }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="เส้นขอบ · ล้างค่า">
        <div class="field">
          <app-sf-multicolumn-combobox
            [data]="offices"
            [columns]="columns"
            [fields]="fields"
            [value]="outlined()"
            placeholder="ค้นหาสำนักงาน"
            cssClass="e-outline"
            [allowFiltering]="true"
            [allowSorting]="false"
            [filterType]="'Contains'"
            [showClearButton]="true"
            [gridSettings]="lineSettings"
            (valueChange)="outlined.set($event)"
          />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="อ่านอย่างเดียว · ปิดใช้">
        <div class="row">
          <div class="field">
            <app-sf-multicolumn-combobox
              [data]="offices"
              [columns]="columns"
              [fields]="fields"
              value="KK-03"
              placeholder="อ่านอย่างเดียว"
              [readOnly]="true"
              [showClearButton]="false"
            />
          </div>
          <div class="field">
            <app-sf-multicolumn-combobox
              [data]="offices"
              [columns]="columns"
              [fields]="fields"
              value="SK-04"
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
export class SfMultiColumnComboBoxCatalogDemo {
  protected readonly columns = COLUMNS;
  protected readonly fields = { text: 'name', value: 'code' };
  protected readonly gridSettings = { enableAltRow: true, gridLines: 'Both' as const };
  protected readonly lineSettings = { enableAltRow: false, gridLines: 'Horizontal' as const };
  protected readonly offices = OFFICES;
  protected readonly value = signal('BK-01');
  protected readonly outlined = signal('CM-02');
  protected readonly options = sfCatalogOptions<SfMultiColumnComboBoxOptions>();
  protected readonly rows = computed(() => (this.options().enableVirtualization ? VIRTUAL_OFFICES : OFFICES));
}
