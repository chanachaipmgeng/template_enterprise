import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { type AggregateRowModel } from '@syncfusion/ej2-angular-grids';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import {
  SF_GRID_AGGREGATE_PROVIDERS,
  SF_GRID_CONTEXT_MENU_PROVIDERS,
  SF_GRID_DETAIL_PROVIDERS,
  SF_GRID_EDIT_PROVIDERS,
  SF_GRID_GROUP_PROVIDERS,
  SF_GRID_INFINITE_SCROLL_PROVIDERS,
  SF_GRID_PDF_EXPORT_PROVIDERS,
  SF_GRID_ROW_DRAG_PROVIDERS,
  SF_GRID_SELECTION_PROVIDERS,
  SF_GRID_VIRTUAL_SCROLL_PROVIDERS,
  SfGridColumn,
  SfGridComponent,
  SfGridOptions,
} from './sf-grid';

interface DemoRow {
  id: string;
  title: string;
  owner: string;
  status: string;
  amount: number;
  note: string;
}

const TITLES = ['ร่างขอบเขตงาน', 'ตรวจแบบฟอร์ม', 'สรุปรายงานสัปดาห์', 'จัดลำดับไตรมาส', 'เทียบรายการซ้ำ', 'ปิดงานชุดเก่า'];
const OWNERS = ['มาลา', 'กันต์', 'อร', 'วิน'];
const STATUSES = ['ร่าง', 'กำลังทำ', 'รอตรวจ', 'เสร็จ'];

const ROWS: DemoRow[] = Array.from({ length: 48 }, (_, index) => ({
  id: `A-${String(index + 1).padStart(2, '0')}`,
  title: TITLES[index % TITLES.length] ?? 'รายการ',
  owner: OWNERS[index % OWNERS.length] ?? 'มาลา',
  status: STATUSES[index % STATUSES.length] ?? 'ร่าง',
  amount: (index + 1) * 1250,
  note: `บันทึกของรายการที่ ${index + 1}`,
}));

const COLUMNS: SfGridColumn[] = [
  { field: 'id', headerText: 'รหัส', width: 90, isPrimaryKey: true, allowEditing: false },
  { field: 'title', headerText: 'รายการ', width: 220 },
  { field: 'owner', headerText: 'ผู้รับผิดชอบ', width: 140 },
  { field: 'status', headerText: 'สถานะ', width: 120, cellType: 'badge' },
  { field: 'amount', headerText: 'จำนวน', width: 120, textAlign: 'Right', type: 'number', format: 'N0' },
];

const AGGREGATES: AggregateRowModel[] = [
  { columns: [{ type: 'Sum', field: 'amount', format: 'N0', footerTemplate: 'รวม: ${Sum}' }] },
];

@Component({
  selector: 'app-sf-grid-catalog-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfGridComponent, CatalogVariants, CatalogVariant],
  providers: [
    ...SF_GRID_EDIT_PROVIDERS,
    ...SF_GRID_GROUP_PROVIDERS,
    ...SF_GRID_AGGREGATE_PROVIDERS,
    ...SF_GRID_DETAIL_PROVIDERS,
    ...SF_GRID_VIRTUAL_SCROLL_PROVIDERS,
    ...SF_GRID_INFINITE_SCROLL_PROVIDERS,
    ...SF_GRID_PDF_EXPORT_PROVIDERS,
    ...SF_GRID_ROW_DRAG_PROVIDERS,
    ...SF_GRID_CONTEXT_MENU_PROVIDERS,
    ...SF_GRID_SELECTION_PROVIDERS,
  ],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ตามตัวเลือก">
        <app-sf-grid
          [data]="rows"
          [columns]="columns"
          [stateMotion]="true"
          [options]="options()"
          [aggregates]="options().aggregates ? aggregates : []"
          [detailTemplate]="options().detailTemplate ? detailTpl : null"
          [rowTemplate]="options().rowTemplate ? rowTpl : null"
        />
      </app-catalog-variant>
      <app-catalog-variant label="กะทัดรัด · เลือกแถว">
        <app-sf-grid [data]="compactRows" [columns]="columns" [options]="compactOptions" />
      </app-catalog-variant>
    </app-catalog-variants>
    <ng-template #detailTpl let-row>
      <div class="sf-grid-demo-detail">
        <p>{{ row.title }}</p>
        <p><span>ผู้รับผิดชอบ</span> {{ row.owner }} · <span>บันทึก</span> {{ row.note }}</p>
      </div>
    </ng-template>
    <ng-template #rowTpl let-row>
      <tr>
        @if (options().checkboxSelection) {
          <td class="e-rowcell"></td>
        }
        <td class="e-rowcell">{{ row.id }}</td>
        <td class="e-rowcell">{{ row.title }}</td>
        <td class="e-rowcell">{{ row.owner }}</td>
        <td class="e-rowcell">{{ row.status }}</td>
        <td class="e-rowcell">{{ row.amount }}</td>
      </tr>
    </ng-template>
  `,
  styles: `
    .sf-grid-demo-detail { padding: var(--space-2) var(--space-3) var(--space-3) 28px; }
    .sf-grid-demo-detail p { margin: 0 0 var(--space-1); }
    .sf-grid-demo-detail span { color: var(--muted); }
  `,
})
export class SfGridCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true });
  protected readonly rows = ROWS.map((row) => ({ ...row }));
  protected readonly compactRows = ROWS.slice(0, 12).map((row) => ({ ...row }));
  protected readonly columns = COLUMNS;
  protected readonly aggregates = AGGREGATES;
  protected readonly compactOptions: SfGridOptions = {
    paging: true,
    pageSize: 5,
    sorting: true,
    density: 'compact',
    checkboxSelection: true,
    height: 260,
    motion: 'none',
  };
  protected readonly options = computed<SfGridOptions>(() => {
    const raw: SfGridOptions = {
      ...((this.ctx?.options() ?? {}) as SfGridOptions),
      pageSize: 8,
      height: 420,
      motion: 'none',
    };
    if (raw.virtualScroll) raw.infiniteScroll = false;
    return raw;
  });
}
