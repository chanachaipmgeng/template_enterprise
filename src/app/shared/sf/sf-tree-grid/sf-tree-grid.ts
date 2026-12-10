import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  viewChild,
} from '@angular/core';
import {
  AggregateService,
  EditService,
  ExcelExportService,
  FilterService,
  FreezeService,
  PageService,
  PdfExportService,
  RowDDService,
  SelectionService,
  SortService,
  ToolbarService,
  TreeGridComponent,
  TreeGridModule,
  VirtualScrollService,
  type AggregateRowModel,
  type EditSettingsModel,
  type FilterSettingsModel,
  type PageSettingsModel,
  type TreeGridModel,
} from '@syncfusion/ej2-angular-treegrid';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';

export type SfTreeGridEditMode = 'None' | 'Cell' | 'Row' | 'Dialog' | 'Batch';
export type SfTreeGridDataMode = 'child' | 'self';

export interface SfTreeGridColumn {
  field: string;
  headerText: string;
  width?: number | string;
  minWidth?: number | string;
  textAlign?: 'Left' | 'Right' | 'Center' | 'Justify';
  format?: string;
  type?: 'string' | 'number' | 'boolean' | 'date' | 'datetime';
  isPrimaryKey?: boolean;
  visible?: boolean;
  allowEditing?: boolean;
}

export interface SfTreeGridOptions {
  id?: string;
  height?: string | number;
  motion?: MotionInput;
  /** `child` uses `childMapping`. `self` uses `idMapping` and `parentIdMapping`. */
  dataMode?: SfTreeGridDataMode;
  childMapping?: string;
  idMapping?: string;
  parentIdMapping?: string;
  treeColumnIndex?: number;
  /** Start with every branch collapsed. */
  collapsed?: boolean;
  sorting?: boolean;
  filtering?: boolean;
  paging?: boolean;
  pageSize?: number;
  /** Requires `SF_TREE_GRID_EDIT_PROVIDERS`. */
  editMode?: SfTreeGridEditMode;
  /** Requires `SF_TREE_GRID_ROW_DRAG_PROVIDERS`. */
  rowDragDrop?: boolean;
  /** Shows the `aggregates` input. Requires `SF_TREE_GRID_AGGREGATE_PROVIDERS`. */
  aggregates?: boolean;
  /** Requires `SF_TREE_GRID_FREEZE_PROVIDERS`. Ignored while virtualization is on. */
  frozenColumns?: number;
  /** Requires `SF_TREE_GRID_VIRTUAL_PROVIDERS`. Turns paging off. */
  virtualScroll?: boolean;
  /** Requires `SF_TREE_GRID_EXCEL_EXPORT_PROVIDERS`. */
  excelExport?: boolean;
  /** Requires `SF_TREE_GRID_PDF_EXPORT_PROVIDERS`. */
  pdfExport?: boolean;
  /** Turns on both Excel and PDF export. */
  export?: boolean;
  /** Any TreeGrid property. Wins over the flags above. `columns` stays on the columns input. */
  model?: Partial<TreeGridModel>;
}

/** Paging, sorting, filtering, selection, and the toolbar are registered on the wrapper. */
export const SF_TREE_GRID_EDIT_PROVIDERS = [EditService];
export const SF_TREE_GRID_ROW_DRAG_PROVIDERS = [RowDDService];
export const SF_TREE_GRID_AGGREGATE_PROVIDERS = [AggregateService];
export const SF_TREE_GRID_FREEZE_PROVIDERS = [FreezeService];
export const SF_TREE_GRID_VIRTUAL_PROVIDERS = [VirtualScrollService];
export const SF_TREE_GRID_EXCEL_EXPORT_PROVIDERS = [ExcelExportService];
export const SF_TREE_GRID_PDF_EXPORT_PROVIDERS = [PdfExportService];

const TREE_BOUND_KEYS = new Set<keyof TreeGridModel>([
  'dataSource',
  'childMapping',
  'idMapping',
  'parentIdMapping',
  'treeColumnIndex',
  'enableCollapseAll',
  'allowPaging',
  'pageSettings',
  'allowSorting',
  'allowFiltering',
  'filterSettings',
  'editSettings',
  'allowRowDragAndDrop',
  'rowDropSettings',
  'aggregates',
  'frozenColumns',
  'enableVirtualization',
  'allowExcelExport',
  'allowPdfExport',
  'toolbar',
  'height',
  'columns',
]);

let nextTreeId = 1;

@Component({
  selector: 'app-sf-tree-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TreeGridModule, MotionWrapperComponent],
  providers: [PageService, SortService, FilterService, SelectionService, ToolbarService],
  template: `
    <app-motion-wrapper [config]="motionConfig()" variant="none">
      @for (stamp of [structureKey()]; track stamp) {
        <ejs-treegrid
          #treeRef
          [id]="treeId()"
          width="100%"
          [height]="height()"
          [dataSource]="dataSource()"
          [childMapping]="childMapping()"
          [idMapping]="idMapping()"
          [parentIdMapping]="parentIdMapping()"
          [treeColumnIndex]="treeColumnIndex()"
          [enableCollapseAll]="collapsed()"
          [allowPaging]="paging()"
          [pageSettings]="pageSettings()"
          [allowSorting]="sorting()"
          [allowFiltering]="filtering()"
          [filterSettings]="filterSettings()"
          [editSettings]="editSettings()"
          [allowRowDragAndDrop]="rowDrag()"
          [rowDropSettings]="rowDropSettings()"
          [aggregates]="aggregateRows()"
          [frozenColumns]="frozen()"
          [enableVirtualization]="virtual()"
          [allowExcelExport]="excel()"
          [allowPdfExport]="pdf()"
          [toolbar]="toolbar()"
          (toolbarClick)="onToolbarClick($event)"
        >
          <e-columns>
            @for (col of columns(); track col.field) {
              <e-column
                [field]="col.field"
                [headerText]="col.headerText"
                [width]="col.width ?? 'auto'"
                [minWidth]="col.minWidth ?? 60"
                [textAlign]="col.textAlign ?? 'Left'"
                [format]="col.format!"
                [type]="col.type!"
                [visible]="col.visible ?? true"
                [isPrimaryKey]="col.isPrimaryKey ?? false"
                [allowEditing]="col.allowEditing ?? true"
              />
            }
          </e-columns>
        </ejs-treegrid>
      }
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
  `,
})
export class SfTreeGridComponent {
  private readonly autoId = `sf-tree-${nextTreeId++}`;
  private readonly tree = viewChild<TreeGridComponent>('treeRef');

  readonly data = input<object[]>([]);
  readonly columns = input<readonly SfTreeGridColumn[]>([]);
  readonly aggregates = input<readonly AggregateRowModel[]>([]);
  readonly options = input<SfTreeGridOptions>({});
  readonly motion = input<MotionInput>('none');

  constructor() {
    effect(() => {
      const tree = this.tree();
      const extra = this.extraModel();
      if (!tree || !extra) return;
      queueMicrotask(() => {
        if (tree.isDestroyed) return;
        Object.assign(tree, extra);
        tree.dataBind();
      });
    });
  }

  protected readonly motionConfig = computed(() => this.options().motion ?? this.motion());
  protected readonly treeId = computed(() => this.options().id || this.autoId);
  protected readonly selfRef = computed(() => {
    const model = this.options().model;
    if (model?.parentIdMapping && !model.childMapping) return true;
    return (this.options().dataMode ?? 'child') === 'self';
  });
  protected readonly childMapping = computed(() => {
    const fromModel = this.options().model?.childMapping;
    if (fromModel) return fromModel;
    if (this.selfRef()) return undefined;
    return this.options().childMapping ?? 'children';
  });
  protected readonly idMapping = computed(() => {
    if (!this.selfRef()) return undefined;
    return this.options().model?.idMapping ?? this.options().idMapping ?? 'id';
  });
  protected readonly parentIdMapping = computed(() => {
    if (!this.selfRef()) return undefined;
    return this.options().model?.parentIdMapping ?? this.options().parentIdMapping ?? 'parentId';
  });
  protected readonly treeColumnIndex = computed(() => this.options().model?.treeColumnIndex ?? this.options().treeColumnIndex ?? 1);
  protected readonly collapsed = computed(() => this.options().model?.enableCollapseAll ?? this.options().collapsed ?? false);
  protected readonly sorting = computed(() => this.options().model?.allowSorting ?? this.options().sorting ?? true);
  protected readonly filtering = computed(() => this.options().model?.allowFiltering ?? this.options().filtering ?? false);
  protected readonly virtual = computed(() => this.options().model?.enableVirtualization ?? this.options().virtualScroll ?? false);
  protected readonly paging = computed(() => {
    const fromModel = this.options().model?.allowPaging;
    if (fromModel !== undefined) return fromModel;
    if (this.virtual()) return false;
    return this.options().paging ?? true;
  });
  protected readonly rowDrag = computed(() => this.options().model?.allowRowDragAndDrop ?? this.options().rowDragDrop ?? false);
  protected readonly excel = computed(() => this.options().model?.allowExcelExport ?? this.options().excelExport ?? this.options().export ?? false);
  protected readonly pdf = computed(() => this.options().model?.allowPdfExport ?? this.options().pdfExport ?? this.options().export ?? false);
  protected readonly frozen = computed(() => {
    if (this.virtual()) return 0;
    return this.options().model?.frozenColumns ?? this.options().frozenColumns ?? 0;
  });
  protected readonly height = computed(() => {
    const fromModel = this.options().model?.height;
    if (fromModel !== undefined) return fromModel;
    const requested = this.options().height ?? 420;
    if (this.virtual() && (requested === 'auto' || requested === '100%')) return 420;
    return requested;
  });
  protected readonly dataSource = computed(() => this.options().model?.dataSource ?? this.data());
  protected readonly pageSettings = computed<PageSettingsModel>(() => this.options().model?.pageSettings ?? { pageSize: this.options().pageSize ?? 12 });
  protected readonly filterSettings = computed<FilterSettingsModel>(() => this.options().model?.filterSettings ?? { type: 'Menu' });
  protected readonly editSettings = computed<EditSettingsModel>(() => {
    const fromModel = this.options().model?.editSettings;
    if (fromModel) return fromModel;
    const mode = this.options().editMode ?? 'None';
    if (mode === 'None') return { allowAdding: false, allowEditing: false, allowDeleting: false, mode: 'Row' };
    return { allowAdding: true, allowEditing: true, allowDeleting: true, mode };
  });
  protected readonly aggregateRows = computed<AggregateRowModel[]>(() => {
    const fromModel = this.options().model?.aggregates;
    if (fromModel) return fromModel;
    if (this.options().aggregates === false) return [];
    return [...this.aggregates()];
  });
  protected readonly rowDropSettings = computed(() => {
    const fromModel = this.options().model?.rowDropSettings;
    if (fromModel) return fromModel;
    if (!this.rowDrag()) return undefined;
    return { targetID: this.treeId() };
  });
  protected readonly toolbar = computed(() => {
    const fromModel = this.options().model?.toolbar;
    if (fromModel !== undefined) return fromModel;
    const items: string[] = [];
    if (this.editSettings().allowAdding || this.editSettings().allowEditing || this.editSettings().allowDeleting) {
      items.push('Add', 'Edit', 'Delete', 'Update', 'Cancel');
    }
    if (this.excel()) items.push('ExcelExport');
    if (this.pdf()) items.push('PdfExport');
    return items.length ? items : undefined;
  });
  protected readonly structureKey = computed(() =>
    [this.selfRef() ? 'self' : 'child', this.virtual() ? 'v' : 'p', this.editSettings().allowEditing ? (this.editSettings().mode ?? 'edit') : 'off'].join(':'),
  );

  private readonly extraModel = computed(() => {
    const model = this.options().model;
    if (!model) return null;
    const extra: Record<string, unknown> = {};
    for (const key of Object.keys(model)) {
      if (TREE_BOUND_KEYS.has(key as keyof TreeGridModel)) continue;
      const value = model[key as keyof TreeGridModel];
      if (value === undefined) continue;
      extra[key] = value;
    }
    return Object.keys(extra).length ? extra : null;
  });

  protected onToolbarClick(args: { item?: { id?: string } }): void {
    const itemId = args.item?.id ?? '';
    const tree = this.tree();
    const fileName = this.treeId();
    if (!tree) return;
    if (itemId.endsWith('_excelexport')) {
      void tree.excelExport({ fileName: `${fileName}.xlsx` });
      return;
    }
    if (itemId.endsWith('_pdfexport')) {
      void tree.pdfExport({ fileName: `${fileName}.pdf` });
    }
  }
}
