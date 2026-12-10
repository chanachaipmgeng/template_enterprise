import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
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
  imports: [SfMultiColumnComboBoxComponent],
  template: `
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
  `,
  styles: `
    .field { max-width: 360px; }
    .fine { margin: 8px 0 0; }
  `,
})
export class SfMultiColumnComboBoxCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly columns = COLUMNS;
  protected readonly fields = { text: 'name', value: 'code' };
  protected readonly gridSettings = { enableAltRow: true, gridLines: 'Both' as const };
  protected readonly value = signal('BK-01');
  protected readonly options = computed(() => this.ctx.options() as SfMultiColumnComboBoxOptions);
  protected readonly rows = computed(() => (this.options().enableVirtualization ? VIRTUAL_OFFICES : OFFICES));
}
