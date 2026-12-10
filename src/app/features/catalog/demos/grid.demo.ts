import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { SfGridColumn, SfGridComponent, SfGridOptions } from '../../../shared/sf/sf-grid/sf-grid';
import { CatalogDemoContext } from '../catalog-demo.context';

const COLUMNS: SfGridColumn[] = [
  { field: 'id', headerText: 'รหัส', width: 90, isPrimaryKey: true },
  { field: 'title', headerText: 'รายการ', width: 220 },
  { field: 'owner', headerText: 'ผู้รับผิดชอบ', width: 140 },
  { field: 'status', headerText: 'สถานะ', width: 120, cellType: 'badge' },
  { field: 'amount', headerText: 'จำนวน', width: 110, textAlign: 'Right', type: 'number', format: 'n0' },
];

const ROWS = [
  { id: 'A-01', title: 'ร่างขอบเขตงาน', owner: 'มาลา', status: 'ร่าง', amount: 12 },
  { id: 'A-02', title: 'ตรวจแบบฟอร์ม', owner: 'กันต์', status: 'กำลังทำ', amount: 7 },
  { id: 'A-03', title: 'สรุปรายงานสัปดาห์', owner: 'อร', status: 'เสร็จ', amount: 3 },
  { id: 'A-04', title: 'จัดลำดับไตรมาส', owner: 'มาลา', status: 'รอตรวจ', amount: 5 },
  { id: 'A-05', title: 'เทียบรายการซ้ำ', owner: 'กันต์', status: 'กำลังทำ', amount: 9 },
  { id: 'A-06', title: 'ปิดงานชุดเก่า', owner: 'อร', status: 'เสร็จ', amount: 2 },
];

@Component({
  selector: 'app-catalog-grid-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfGridComponent],
  template: `<app-sf-grid [data]="rows" [columns]="columns" [options]="options()" />`,
})
export class GridCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly rows = ROWS;
  protected readonly columns = COLUMNS;
  protected readonly options = computed<SfGridOptions>(() => ({
    ...(this.ctx.options() as SfGridOptions),
    pageSize: 8,
    height: 360,
    motion: 'none',
  }));
}
