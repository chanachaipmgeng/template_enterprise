import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { type AggregateRowModel } from '@syncfusion/ej2-angular-treegrid';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import {
  SF_TREE_GRID_AGGREGATE_PROVIDERS,
  SF_TREE_GRID_EDIT_PROVIDERS,
  SF_TREE_GRID_EXCEL_EXPORT_PROVIDERS,
  SF_TREE_GRID_FREEZE_PROVIDERS,
  SF_TREE_GRID_PDF_EXPORT_PROVIDERS,
  SF_TREE_GRID_ROW_DRAG_PROVIDERS,
  SF_TREE_GRID_VIRTUAL_PROVIDERS,
  SfTreeGridColumn,
  SfTreeGridComponent,
  SfTreeGridDataMode,
  SfTreeGridOptions,
} from './sf-tree-grid';

interface TreeRow {
  id: number;
  parentId: number | null;
  name: string;
  owner: string;
  budget: number;
  children?: TreeRow[];
}

const OWNERS = ['มาลา', 'กันต์', 'อร', 'วิน'];
const GROUPS = ['ฝ่ายขาย', 'ฝ่ายบัญชี', 'ฝ่ายผลิต'];

const TREE: TreeRow[] = GROUPS.map((name, group) => ({
  id: group + 1,
  parentId: null,
  name,
  owner: OWNERS[group] ?? 'มาลา',
  budget: 20000 + group * 4000,
  children: Array.from({ length: 12 }, (_, index) => ({
    id: (group + 1) * 100 + index + 1,
    parentId: group + 1,
    name: `งาน ${group + 1}.${index + 1}`,
    owner: OWNERS[(index + group) % OWNERS.length] ?? 'มาลา',
    budget: 8000 + index * 1500 + group * 500,
  })),
}));

const FLAT: TreeRow[] = TREE.flatMap((node) => {
  const { children, ...parent } = node;
  return [parent, ...(children ?? [])];
});

const COLUMNS: SfTreeGridColumn[] = [
  { field: 'id', headerText: 'รหัส', width: 90, isPrimaryKey: true, allowEditing: false },
  { field: 'name', headerText: 'งาน', width: 220 },
  { field: 'owner', headerText: 'ผู้รับผิดชอบ', width: 140 },
  { field: 'budget', headerText: 'งบ', width: 130, textAlign: 'Right', type: 'number', format: 'N0' },
];

const AGGREGATES: AggregateRowModel[] = [
  { columns: [{ type: 'Sum', field: 'budget', format: 'N0', footerTemplate: 'รวม: ${Sum}' }] },
];

const SMALL_TREE: TreeRow[] = GROUPS.map((name, group) => ({
  id: group + 1,
  parentId: null,
  name,
  owner: OWNERS[group] ?? 'มาลา',
  budget: 20000 + group * 4000,
  children: Array.from({ length: 2 }, (_, index) => ({
    id: (group + 1) * 100 + index + 1,
    parentId: group + 1,
    name: `งาน ${group + 1}.${index + 1}`,
    owner: OWNERS[(index + group) % OWNERS.length] ?? 'มาลา',
    budget: 8000 + index * 1500 + group * 500,
  })),
}));

const FOLDED_OPTIONS: SfTreeGridOptions = {
  pageSize: 6,
  height: 280,
  treeColumnIndex: 1,
  motion: 'none',
  collapsed: true,
  paging: true,
  sorting: true,
  dataMode: 'child',
};

@Component({
  selector: 'app-sf-tree-grid-catalog-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfTreeGridComponent, CatalogVariants, CatalogVariant],
  providers: [
    ...SF_TREE_GRID_EDIT_PROVIDERS,
    ...SF_TREE_GRID_ROW_DRAG_PROVIDERS,
    ...SF_TREE_GRID_AGGREGATE_PROVIDERS,
    ...SF_TREE_GRID_FREEZE_PROVIDERS,
    ...SF_TREE_GRID_VIRTUAL_PROVIDERS,
    ...SF_TREE_GRID_EXCEL_EXPORT_PROVIDERS,
    ...SF_TREE_GRID_PDF_EXPORT_PROVIDERS,
  ],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ตามตัวเลือก">
        <app-sf-tree-grid
          [data]="rows()"
          [columns]="columns"
          [options]="options()"
          [aggregates]="options().aggregates ? aggregates : []"
        />
      </app-catalog-variant>
      <app-catalog-variant label="พับสาขา">
        <app-sf-tree-grid [data]="foldedRows" [columns]="columns" [options]="foldedOptions" />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
})
export class SfTreeGridCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true });
  protected readonly columns = COLUMNS;
  protected readonly aggregates = AGGREGATES;
  protected readonly foldedRows = cloneTree(SMALL_TREE);
  protected readonly foldedOptions = FOLDED_OPTIONS;
  protected readonly options = computed<SfTreeGridOptions>(() => ({
    ...((this.ctx?.options() ?? {}) as SfTreeGridOptions),
    pageSize: 8,
    height: 420,
    treeColumnIndex: 1,
    motion: 'none',
  }));
  protected readonly rows = computed(() => (this.mode() === 'self' ? FLAT.map((row) => ({ ...row })) : cloneTree(TREE)));
  private readonly mode = computed<SfTreeGridDataMode>(() => (this.options().dataMode === 'self' ? 'self' : 'child'));
}

function cloneTree(nodes: readonly TreeRow[]): TreeRow[] {
  return nodes.map((node) => ({
    ...node,
    children: node.children ? cloneTree(node.children) : undefined,
  }));
}
