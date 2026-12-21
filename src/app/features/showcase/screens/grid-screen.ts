import { afterNextRender, ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { DataManager, type Query } from '@syncfusion/ej2-data';
import { type RowSelectEventArgs } from '@syncfusion/ej2-angular-grids';
import { type ColumnsModel, type RuleModel } from '@syncfusion/ej2-angular-querybuilder';
import { SfContextMenuComponent, type SfMenuItem as SfContextItem } from '../../../shared/sf/sf-context-menu/sf-context-menu';
import { SfDropdownMenuComponent, type SfMenuItem } from '../../../shared/sf/sf-dropdown-menu/sf-dropdown-menu';
import { SfGridColumn, SfGridComponent, listGridOptions } from '../../../shared/sf/sf-grid/sf-grid';
import { SfQueryBuilderComponent } from '../../../shared/sf/sf-query-builder/sf-query-builder';
import { SectionCardComponent } from '../../../shared/ui/section-card/section-card';
import { GRID_ROWS } from '../fixtures';

interface RequestRow {
  id: string;
  title: string;
  status: string;
  progress: number;
  owner: string;
}

const FILTER_COLUMNS: ColumnsModel[] = [
  { field: 'title', label: 'รายการ', type: 'string' },
  { field: 'owner', label: 'ผู้ดูแล', type: 'string' },
  { field: 'status', label: 'สถานะ', type: 'string', values: ['ร่าง', 'กำลังทำ', 'รอตรวจ', 'เสร็จ'] },
  { field: 'progress', label: 'คืบหน้า', type: 'number' },
];

const FILTER_RULE: RuleModel = {
  condition: 'and',
  rules: [{ field: 'status', label: 'สถานะ', type: 'string', operator: 'equal', value: 'ร่าง' }],
};

@Component({
  selector: 'app-showcase-grid-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SectionCardComponent,
    SfQueryBuilderComponent,
    SfGridComponent,
    SfDropdownMenuComponent,
    SfContextMenuComponent,
  ],
  template: `
    <div class="page">
      <app-section-card title="ตัวกรอง" subtitle="เงื่อนไขนี้กรองตารางคำขอด้านล่าง">
        <app-sf-query-builder
          [columns]="filterColumns"
          [rule]="filterRule"
          [dataSource]="source"
          (ruleChange)="onRules($event)"
        />
        <p class="fine">{{ filtered().length }} จาก {{ source.length }} รายการ</p>
      </app-section-card>

      <app-section-card
        title="รายการคำขอ"
        subtitle="เลือกแถว แล้วใช้เมนูการทำงานหรือคลิกขวาที่แถบด้านล่าง"
      >
        <app-sf-dropdown-menu
          actions
          content="การทำงาน"
          iconCss="e-icons e-menu"
          variant="outline"
          [items]="rowActions"
          [disabled]="!selected()"
          (select)="noteMenu($event, 'เมนู')"
        />
        <app-sf-grid [data]="filtered()" [columns]="columns" [options]="gridOptions" (rowSelected)="onRow($event)" />
        <p class="fine">แถวที่เลือก: {{ selected() || 'ยังไม่เลือก' }}@if (actionNote()) { · {{ actionNote() }} }</p>
        <div id="showcase-request-menu" class="menu-target">
          คลิกขวาที่นี่เพื่อจัดการ{{ selected() ? ' «' + selected() + '»' : 'รายการ' }}
        </div>
        <app-sf-context-menu
          target="#showcase-request-menu"
          [items]="contextItems"
          (select)="noteMenu($event, 'คลิกขวา')"
        />
      </app-section-card>
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .page { display: grid; gap: var(--space-3-5); min-width: 0; }
    .fine { margin-top: var(--space-2-5); }
    .menu-target {
      margin-top: var(--space-2-5);
      padding: var(--space-2-5) var(--space-3);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-sm);
      font-size: var(--text-sm);
    }
  `,
})
export class ShowcaseGridScreen {
  private readonly builder = viewChild(SfQueryBuilderComponent);
  protected readonly source: RequestRow[] = GRID_ROWS.map((row) => ({ ...row }));

  protected readonly filterColumns = FILTER_COLUMNS;
  protected readonly filterRule = FILTER_RULE;
  protected readonly filtered = signal<RequestRow[]>(this.source.filter((row) => row.status === 'ร่าง'));
  protected readonly selected = signal('');
  protected readonly actionNote = signal('');
  protected readonly columns: SfGridColumn[] = [
    { field: 'id', headerText: 'รหัส', width: 90, isPrimaryKey: true },
    { field: 'title', headerText: 'รายการ', width: 180 },
    { field: 'status', headerText: 'สถานะ', width: 110, cellType: 'badge' },
    { field: 'progress', headerText: 'คืบหน้า', width: 140, cellType: 'progress' },
    { field: 'owner', headerText: 'ผู้ดูแล', width: 110 },
  ];
  protected readonly gridOptions = listGridOptions({
    pageSize: 8,
    pageSizes: false,
    height: 240,
    motion: 'none',
  });
  protected readonly rowActions: readonly SfMenuItem[] = [
    { id: 'open', text: 'เปิด', iconCss: 'e-icons e-folder-open' },
    { id: 'assign', text: 'มอบหมาย', iconCss: 'e-icons e-people' },
    { separator: true },
    { id: 'export', text: 'ส่งออก', iconCss: 'e-icons e-export' },
  ];
  protected readonly contextItems: readonly SfContextItem[] = [
    { id: 'detail', text: 'เปิดรายละเอียด', iconCss: 'e-icons e-description' },
    { id: 'copy', text: 'คัดลอกรหัส', iconCss: 'e-icons e-copy' },
    { separator: true },
    { id: 'remove', text: 'นำออก', iconCss: 'e-icons e-trash' },
  ];

  constructor() {
    afterNextRender(() => this.apply(this.builder()?.getDataManagerQuery(this.filterRule) ?? null));
  }

  protected onRules(rule: RuleModel): void {
    this.apply(this.builder()?.getDataManagerQuery(rule) ?? null);
  }

  protected onRow(event: RowSelectEventArgs): void {
    const raw = event.data;
    const row = (Array.isArray(raw) ? raw[0] : raw) as RequestRow | undefined;
    this.selected.set(row?.title ?? '');
  }

  protected noteMenu(event: { item?: { text?: string } }, source: string): void {
    const label = event.item?.text ?? '';
    const target = this.selected() || 'ยังไม่เลือกแถว';
    this.actionNote.set(`${source}: ${label} · ${target}`);
  }

  private apply(query: Query | null): void {
    if (!query) {
      this.filtered.set(this.source);
      return;
    }
    try {
      const matched = new DataManager(this.source.map((row) => ({ ...row }))).executeLocal(query) as RequestRow[];
      this.filtered.set(matched);
      if (this.selected() && !matched.some((row) => row.title === this.selected())) this.selected.set('');
    } catch {
      this.filtered.set(this.source);
    }
  }
}
