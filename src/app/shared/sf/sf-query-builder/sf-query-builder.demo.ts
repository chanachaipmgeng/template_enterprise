import { ChangeDetectionStrategy, Component, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { DataManager, type Query } from '@syncfusion/ej2-data';
import { type ColumnsModel, type RuleModel } from '@syncfusion/ej2-angular-querybuilder';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfGridComponent, type SfGridColumn, type SfGridOptions } from '../sf-grid/sf-grid';
import {
  SF_QUERY_BUILDER_LIBRARY_PROVIDERS,
  SfQueryBuilderComponent,
  type SfQueryBuilderOptions,
} from './sf-query-builder';

interface Row {
  id: string;
  title: string;
  owner: string;
  status: string;
  amount: number;
}

const ROWS: Row[] = [
  { id: 'A-01', title: 'ร่างขอบเขตงาน', owner: 'มาลา', status: 'ร่าง', amount: 12 },
  { id: 'A-02', title: 'ตรวจแบบฟอร์ม', owner: 'กันต์', status: 'กำลังทำ', amount: 7 },
  { id: 'A-03', title: 'สรุปรายงานสัปดาห์', owner: 'อร', status: 'เสร็จ', amount: 3 },
  { id: 'A-04', title: 'จัดลำดับไตรมาส', owner: 'มาลา', status: 'รอตรวจ', amount: 5 },
  { id: 'A-05', title: 'เทียบรายการซ้ำ', owner: 'กันต์', status: 'กำลังทำ', amount: 9 },
  { id: 'A-06', title: 'ปิดงานชุดเก่า', owner: 'อร', status: 'เสร็จ', amount: 2 },
];

const COLUMNS: ColumnsModel[] = [
  { field: 'title', label: 'รายการ', type: 'string' },
  { field: 'owner', label: 'ผู้รับผิดชอบ', type: 'string' },
  { field: 'status', label: 'สถานะ', type: 'string', values: ['ร่าง', 'กำลังทำ', 'เสร็จ', 'รอตรวจ'] },
  { field: 'amount', label: 'จำนวน', type: 'number' },
];

const INITIAL_RULE: RuleModel = {
  condition: 'and',
  rules: [{ field: 'owner', label: 'ผู้รับผิดชอบ', type: 'string', operator: 'equal', value: 'มาลา' }],
};

const DONE_RULE: RuleModel = {
  condition: 'and',
  rules: [{ field: 'status', label: 'สถานะ', type: 'string', operator: 'equal', value: 'เสร็จ' }],
};

const GRID_COLUMNS: SfGridColumn[] = [
  { field: 'id', headerText: 'รหัส', width: 90, isPrimaryKey: true },
  { field: 'title', headerText: 'รายการ', width: 220 },
  { field: 'owner', headerText: 'ผู้รับผิดชอบ', width: 140 },
  { field: 'status', headerText: 'สถานะ', width: 120, cellType: 'badge' },
  { field: 'amount', headerText: 'จำนวน', width: 110, textAlign: 'Right', type: 'number', format: 'n0' },
];

const GRID_OPTIONS: SfGridOptions = { paging: false, sorting: true, height: 280, motion: 'none' };

@Component({
  selector: 'app-sf-query-builder-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfQueryBuilderComponent, SfGridComponent, CatalogVariants, CatalogVariant],
  providers: [...SF_QUERY_BUILDER_LIBRARY_PROVIDERS],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ตามตัวเลือก">
        <div class="qb-demo">
          <p class="qb-demo__note">เงื่อนไขด้านล่างกรองตารางจำลองผ่าน DataManager ชุดเดียวกัน</p>
          <app-sf-query-builder
            #builder
            [columns]="columns"
            [rule]="rule"
            [dataSource]="rows"
            [options]="options()"
            (ruleChange)="onRules($event)"
          />
          <p class="qb-demo__export">SQL: {{ sql() || '—' }}</p>
          <p class="qb-demo__export">Mongo: {{ mongo() || '—' }}</p>
          <p class="qb-demo__count">{{ filtered().length }} จาก {{ total }} รายการ</p>
          <app-sf-grid [data]="filtered()" [columns]="gridColumns" [options]="gridOptions" />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="แนวตั้ง · อ่านอย่างเดียว">
        <p class="qb-demo__note">เงื่อนไขสถานะเรียงแนวตั้ง และแก้ไม่ได้</p>
        <app-sf-query-builder
          [columns]="columns"
          [rule]="doneRule"
          [dataSource]="rows"
          displayMode="Vertical"
          [readOnly]="true"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .qb-demo { display: flex; flex-direction: column; gap: var(--space-3); min-width: 0; }
    .qb-demo__note,
    .qb-demo__export,
    .qb-demo__count { margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .qb-demo__export { font-family: ui-monospace, Consolas, monospace; word-break: break-word; }
  `,
})
export class SfQueryBuilderDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true });
  private readonly builder = viewChild(SfQueryBuilderComponent);

  protected readonly columns = COLUMNS;
  protected readonly rule = INITIAL_RULE;
  protected readonly doneRule = DONE_RULE;
  protected readonly rows = ROWS;
  protected readonly total = ROWS.length;
  protected readonly gridColumns = GRID_COLUMNS;
  protected readonly gridOptions = GRID_OPTIONS;
  protected readonly filtered = signal<Row[]>(ROWS.filter((row) => row.owner === 'มาลา'));
  protected readonly sql = signal('');
  protected readonly mongo = signal('');
  protected readonly options = computed(() => (this.ctx?.options() ?? {}) as SfQueryBuilderOptions);

  constructor() {
    afterNextRender(() => this.refresh(this.builder()?.getRules() ?? INITIAL_RULE));
  }

  protected onRules(rule: RuleModel): void {
    this.refresh(rule);
  }

  private refresh(rule: RuleModel): void {
    const builder = this.builder();
    this.sql.set(builder?.getSqlFromRules(rule) ?? '');
    this.mongo.set(builder?.getMongoQuery(rule) ?? '');
    this.apply(builder?.getDataManagerQuery(rule) ?? null);
  }

  private apply(query: Query | null): void {
    if (!query) {
      this.filtered.set(ROWS);
      return;
    }
    try {
      const matched = new DataManager(ROWS.map((row) => ({ ...row }))).executeLocal(query);
      this.filtered.set(matched as Row[]);
    } catch {
      this.filtered.set(ROWS);
    }
  }
}
