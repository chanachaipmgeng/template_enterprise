import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  computed,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import {
  AggregateService,
  ColumnChooserService,
  ContextMenuService,
  DetailRowService,
  EditService,
  ExcelExportService,
  FilterService,
  FreezeService,
  GridComponent,
  GridModule,
  GroupService,
  InfiniteScrollService,
  PageService,
  PageSettingsModel,
  PdfExportService,
  ResizeService,
  RowDDService,
  RowSelectEventArgs,
  SearchService,
  SelectionService,
  SortService,
  ToolbarService,
  VirtualScrollService,
  type AggregateRowModel,
  type ContextMenuItem,
  type EditSettingsModel,
  type GridModel,
  type GroupSettingsModel,
  type SelectionSettingsModel,
} from '@syncfusion/ej2-angular-grids';
import { ViewportService } from '../../../core/viewport.service';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { sfSurfaceMotionClass } from '../../motion/sf-surface-motion';
import { BadgeTone, resolveBadgeTone } from '../../ui/badge';
import { formatDateOnly, formatDateTime } from '../../ui/date-format';
import { StatusBadgeComponent } from '../../ui/status-badge/status-badge';

export type SfGridCellType =
  | 'badge'
  | 'progress'
  | 'metric'
  | 'date'
  | 'datetime'
  | 'code'
  | 'link'
  | 'boolean'
  | 'title-sub';

export interface SfGridColumn {
  field?: string;
  headerText: string;
  width?: number | string;
  minWidth?: number | string;
  textAlign?: 'Left' | 'Right' | 'Center' | 'Justify';
  format?: string;
  type?: 'string' | 'number' | 'boolean' | 'date' | 'datetime';
  visible?: boolean;
  allowFiltering?: boolean;
  allowSorting?: boolean;
  isPrimaryKey?: boolean;
  isFrozen?: boolean;
  cellType?: SfGridCellType;
  toneMap?: Record<string, BadgeTone>;
  badgeTone?: BadgeTone;
  suffix?: string;
  subtitleField?: string;
  linkField?: string;
  linkLabel?: string;
  trueLabel?: string;
  falseLabel?: string;
  templateKey?: string;
  allowEditing?: boolean;
}

/** Inline (`Normal`), dialog, or batch. `None` leaves editing off. */
export type SfGridEditMode = 'None' | 'Normal' | 'Dialog' | 'Batch';

export interface SfGridOptions {
  id?: string;
  paging?: boolean;
  pageSize?: number;
  pageSizes?: boolean | number[];
  sorting?: boolean;
  search?: boolean;
  columnChooser?: boolean;
  excelExport?: boolean;
  csvExport?: boolean;
  exportFileName?: string;
  resizable?: boolean;
  autoFreezeDesktop?: number;
  height?: string | number;
  density?: 'compact' | 'default' | 'comfortable';
  motion?: MotionInput;
  loading?: boolean;
  /** Requires `SF_GRID_EDIT_PROVIDERS`. */
  editMode?: SfGridEditMode;
  /** Requires `SF_GRID_GROUP_PROVIDERS`. */
  grouping?: boolean;
  /** Shows the `aggregates` input. Requires `SF_GRID_AGGREGATE_PROVIDERS`. */
  aggregates?: boolean;
  /** Shows the `detailTemplate` input. Requires `SF_GRID_DETAIL_PROVIDERS`. */
  detailTemplate?: boolean;
  /** Shows the `rowTemplate` input. The template must render the `<tr>`. */
  rowTemplate?: boolean;
  /** Requires `SF_GRID_VIRTUAL_SCROLL_PROVIDERS`. Turns paging off. */
  virtualScroll?: boolean;
  /** Requires `SF_GRID_INFINITE_SCROLL_PROVIDERS`. Turns paging off. Ignored while virtual scroll is on. */
  infiniteScroll?: boolean;
  /** Requires `SF_GRID_PDF_EXPORT_PROVIDERS`. */
  pdfExport?: boolean;
  /** Selects cells so Ctrl+C copies them. Built in; no provider. Checkbox selection keeps row selection instead. */
  clipboard?: boolean;
  /** Requires `SF_GRID_ROW_DRAG_PROVIDERS`. Reorders rows inside this grid. */
  rowDragDrop?: boolean;
  /** Requires `SF_GRID_CONTEXT_MENU_PROVIDERS`. */
  contextMenu?: boolean;
  /** Requires `SF_GRID_SELECTION_PROVIDERS`. Adds a leading checkbox column. */
  checkboxSelection?: boolean;
  /** Parent owns paging, sorting, and search. `data` is the current page. */
  serverPaging?: boolean;
  /** Persist hidden columns, sort, and search under `es-grid-<key>`. */
  persistKey?: string;
  /** When true, toolbar CSV emits `csvExport` instead of the Syncfusion exporter. */
  csvExportExternal?: boolean;
  /**
   * Any GridModel field. Wins over the flags above when both set the same behavior.
   * `columns` stays on the `columns` input so cell types keep working.
   */
  model?: Partial<GridModel>;
}

/**
 * Opt-in services. Register them on the screen that turns the feature on.
 * Clipboard copy is built into the grid; turn it on with `options.clipboard`.
 */
export const SF_GRID_EDIT_PROVIDERS = [EditService];
export const SF_GRID_GROUP_PROVIDERS = [GroupService];
export const SF_GRID_AGGREGATE_PROVIDERS = [AggregateService];
export const SF_GRID_DETAIL_PROVIDERS = [DetailRowService];
export const SF_GRID_VIRTUAL_SCROLL_PROVIDERS = [VirtualScrollService];
export const SF_GRID_INFINITE_SCROLL_PROVIDERS = [InfiniteScrollService];
export const SF_GRID_PDF_EXPORT_PROVIDERS = [PdfExportService];
export const SF_GRID_ROW_DRAG_PROVIDERS = [RowDDService];
export const SF_GRID_CONTEXT_MENU_PROVIDERS = [ContextMenuService];
export const SF_GRID_SELECTION_PROVIDERS = [SelectionService];

const GRID_BOUND_KEYS = new Set<keyof GridModel>([
  'dataSource',
  'allowPaging',
  'pageSettings',
  'allowSorting',
  'allowResizing',
  'allowGrouping',
  'groupSettings',
  'showColumnChooser',
  'allowExcelExport',
  'allowPdfExport',
  'frozenColumns',
  'toolbar',
  'height',
  'enableVirtualization',
  'enableInfiniteScrolling',
  'allowRowDragAndDrop',
  'rowDropSettings',
  'editSettings',
  'selectionSettings',
  'allowSelection',
  'contextMenuItems',
  'aggregates',
  'gridLines',
  'rowHeight',
  'cssClass',
  'columns',
  'detailTemplate',
  'rowTemplate',
]);

export const LIST_PAGE_SIZES = [12, 25, 50, 100] as const;

export function listGridOptions(overrides: SfGridOptions = {}): SfGridOptions {
  return {
    paging: true,
    pageSize: 25,
    pageSizes: [...LIST_PAGE_SIZES],
    sorting: true,
    search: true,
    resizable: true,
    ...overrides,
  };
}

export interface SfGridState {
  page: number;
  pageSize: number;
  sort?: string;
  sortDir?: 'asc' | 'desc';
  search?: string;
}

interface GridPersistState {
  hidden?: string[];
  sort?: { field: string; dir: 'Ascending' | 'Descending' };
  search?: string;
}

const DEFAULT_BADGE_TONES: Record<string, BadgeTone> = {
  ร่าง: 'info',
  กำลังทำ: 'primary',
  รอตรวจ: 'warning',
  เสร็จ: 'success',
  ระงับ: 'danger',
  ผ่าน: 'success',
  ไม่ผ่าน: 'danger',
  สูง: 'danger',
  ปานกลาง: 'warning',
  ต่ำ: 'success',
  เปิด: 'success',
  ปิด: 'secondary',
};

let nextGridId = 1;

@Component({
  selector: 'app-sf-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [GridModule, NgTemplateOutlet, StatusBadgeComponent, MotionWrapperComponent],
  providers: [
    PageService,
    SortService,
    FilterService,
    SearchService,
    ResizeService,
    FreezeService,
    ToolbarService,
    ColumnChooserService,
    ExcelExportService,
  ],
  template: `
    <app-motion-wrapper
      [config]="options().motion"
      variant="fade-up"
      [refreshKey]="motionRefreshKey()"
      [loading]="options().loading ?? false"
    >
      <div class="sf-grid-host" [attr.data-density]="density()" [attr.data-rows-motion]="rowsMotion() ? '' : null">
        @for (stamp of [structureKey()]; track stamp) {
          <ejs-grid
            #gridRef
            [id]="gridId()"
            [dataSource]="dataSource()"
            [allowPaging]="paging()"
            [pageSettings]="pageSettings()"
            [allowSorting]="sorting()"
            [allowResizing]="resizable()"
            [allowGrouping]="grouping()"
            [groupSettings]="groupSettings()"
            [showColumnChooser]="columnChooser()"
            [allowExcelExport]="excelExport() || csvExportEnabled()"
            [allowPdfExport]="pdfExport()"
            [frozenColumns]="frozen()"
            [toolbar]="toolbar()"
            [height]="height()"
            [enableVirtualization]="virtual()"
            [enableInfiniteScrolling]="infinite()"
            [allowRowDragAndDrop]="rowDrag()"
            [rowDropSettings]="rowDropSettings()"
            [editSettings]="editSettings()"
            [selectionSettings]="selectionSettings()"
            [allowSelection]="allowSelection()"
            [contextMenuItems]="contextMenuItems()"
            [aggregates]="aggregateRows()"
            [rowHeight]="rowHeight()"
            [gridLines]="gridLines()"
            [cssClass]="surfaceClass()"
            (toolbarClick)="onToolbarClick($event)"
            (rowSelected)="onRowSelected($event)"
            (rowDeselected)="emitSelection()"
            (created)="onCreated()"
            (actionComplete)="onActionComplete($event)"
          >
            @if (projectDetail(); as tpl) {
              <ng-template #detailTemplate let-row>
                <ng-container [ngTemplateOutlet]="tpl" [ngTemplateOutletContext]="{ $implicit: row }" />
              </ng-template>
            }
            @if (projectRow(); as tpl) {
              <ng-template #rowTemplate let-row>
                <ng-container [ngTemplateOutlet]="tpl" [ngTemplateOutletContext]="{ $implicit: row }" />
              </ng-template>
            }
            <e-columns>
              @if (checkbox()) {
                <e-column type="checkbox" [width]="48"></e-column>
              }
              @for (col of columns(); track col.field || col.headerText) {
                <e-column
                  [field]="col.field ?? ''"
                  [headerText]="col.headerText"
                  [width]="widthOf(col)"
                  [minWidth]="minWidthOf(col)"
                  [textAlign]="col.textAlign ?? 'Left'"
                  [format]="col.format!"
                  [type]="col.type!"
                  [visible]="col.visible ?? true"
                  [allowFiltering]="col.allowFiltering ?? true"
                  [allowSorting]="col.allowSorting ?? true"
                  [allowEditing]="col.allowEditing ?? true"
                  [isPrimaryKey]="col.isPrimaryKey ?? false"
                >
                @if (col.cellType || templateFor(col)) {
                  <ng-template #template let-row>
                    @if (templateFor(col); as tpl) {
                      <ng-container [ngTemplateOutlet]="tpl" [ngTemplateOutletContext]="{ $implicit: row, column: col }" />
                    } @else {
                      @switch (col.cellType) {
                        @case ('badge') {
                          <app-status-badge [label]="text(row, col.field) || '—'" [tone]="badgeTone(col, row)" />
                        }
                        @case ('progress') {
                          @if (isFiniteNum(raw(row, col.field))) {
                            <div class="sf-grid-progress">
                              <span class="sf-grid-progress__val" [style.color]="progressColor(raw(row, col.field))">
                                {{ formatMetric(raw(row, col.field), col.format) }}{{ col.suffix ?? '' }}
                              </span>
                              <span class="sf-grid-progress__track">
                                <span
                                  class="sf-grid-progress__fill"
                                  [style.width.%]="clampPct(raw(row, col.field))"
                                  [style.background]="progressGradient(raw(row, col.field))"
                                ></span>
                              </span>
                            </div>
                          } @else {
                            <span class="sf-grid-muted">—</span>
                          }
                        }
                        @case ('metric') {
                          @if (isFiniteNum(raw(row, col.field))) {
                            <span class="sf-grid-metric">{{ formatMetric(raw(row, col.field), col.format) }}{{ col.suffix ?? '' }}</span>
                          } @else {
                            <span class="sf-grid-muted">—</span>
                          }
                        }
                        @case ('date') {
                          <span class="sf-grid-date">{{ formatDateVal(row, col.field, false) }}</span>
                        }
                        @case ('datetime') {
                          <span class="sf-grid-date">{{ formatDateVal(row, col.field, true) }}</span>
                        }
                        @case ('code') {
                          @if (text(row, col.field); as code) {
                            @if (httpUrl(row, col.linkField); as href) {
                              <a class="sf-grid-code sf-grid-code--link" [href]="href" target="_blank" rel="noopener noreferrer" [title]="code" (click)="onCellAction($event, col, row)">{{ code }}</a>
                            } @else {
                              <span class="sf-grid-code" [title]="code">{{ code }}</span>
                            }
                          } @else {
                            <span class="sf-grid-muted">—</span>
                          }
                        }
                        @case ('link') {
                          @if (httpUrl(row, col.linkField || col.field); as href) {
                            <a class="sf-grid-ext-link" [href]="href" target="_blank" rel="noopener noreferrer" [title]="href" (click)="onCellAction($event, col, row)">
                              <span class="e-icons e-link" aria-hidden="true"></span>
                              <span>{{ col.linkLabel || 'เปิดลิงก์' }}</span>
                            </a>
                          } @else {
                            <span class="sf-grid-muted">{{ text(row, col.field) || '—' }}</span>
                          }
                        }
                        @case ('boolean') {
                          <span class="sf-grid-bool" [class.is-true]="flag(row, col.field)" [class.is-false]="!flag(row, col.field)">
                            <span class="e-icons" [class.e-check]="flag(row, col.field)" [class.e-close]="!flag(row, col.field)" aria-hidden="true"></span>
                            <span>{{ flag(row, col.field) ? (col.trueLabel ?? 'ผ่าน') : (col.falseLabel ?? 'ไม่ผ่าน') }}</span>
                          </span>
                        }
                        @case ('title-sub') {
                          <div class="sf-grid-title-sub">
                            <span class="sf-grid-title-sub__main" [title]="text(row, col.field)">{{ text(row, col.field) || '—' }}</span>
                            @if (col.subtitleField && text(row, col.subtitleField)) {
                              <span class="sf-grid-title-sub__sub">{{ text(row, col.subtitleField) }}</span>
                            }
                          </div>
                        }
                        @default {
                          <span>{{ text(row, col.field) }}</span>
                        }
                      }
                    }
                  </ng-template>
                }
              </e-column>
            }
            </e-columns>
          </ejs-grid>
        }
      </div>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .sf-grid-host {
      min-width: 0;
      overflow: auto;
      border-radius: var(--radius-card);
      border: 1px solid var(--border-glass);
      background: var(--card);
      box-shadow: var(--shadow-card);
      -webkit-backdrop-filter: var(--blur-glass);
      backdrop-filter: var(--blur-glass);
    }
    .sf-grid-host ::ng-deep .e-grid {
      border: 0;
      border-radius: inherit;
    }
    .sf-grid-host[data-density='compact'] ::ng-deep .e-grid .e-rowcell,
    .sf-grid-host[data-density='compact'] ::ng-deep .e-grid .e-headercell {
      padding-top: var(--space-1-5) !important;
      padding-bottom: var(--space-1-5) !important;
      font-size: var(--text-sm);
    }
    .sf-grid-host[data-density='comfortable'] ::ng-deep .e-grid .e-rowcell {
      padding-top: var(--space-3) !important;
      padding-bottom: var(--space-3) !important;
    }
    .sf-grid-progress { display: flex; align-items: center; gap: var(--space-2); min-width: 84px; }
    .sf-grid-progress__val { font-variant-numeric: tabular-nums; font-weight: 700; font-size: var(--text-sm); min-width: 36px; text-align: right; }
    .sf-grid-progress__track { flex: 1; height: 6px; border-radius: var(--radius-pill); background: var(--surface-track); overflow: hidden; }
    .sf-grid-progress__fill {
      display: block;
      height: 100%;
      border-radius: var(--radius-pill);
      transform-origin: left center;
      animation: sf-grid-fill calc(var(--ui-dur) * 4) var(--ui-ease) backwards;
    }
    @keyframes sf-grid-fill { from { transform: scaleX(0); } }
    .sf-grid-metric { font-variant-numeric: tabular-nums; font-weight: 600; }
    .sf-grid-muted { color: var(--muted); }
    .sf-grid-date { font-size: var(--text-sm); font-variant-numeric: tabular-nums; color: var(--muted); white-space: nowrap; }
    .sf-grid-code {
      display: inline-block;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      padding: var(--space-0-5) var(--space-1-5);
      border-radius: var(--radius-xs);
      font-family: ui-monospace, monospace;
      font-size: var(--text-sm);
      background: color-mix(in srgb, var(--muted) 16%, transparent);
      color: var(--ink);
      text-decoration: none;
    }
    .sf-grid-code--link { color: var(--primary-bright); }
    .sf-grid-ext-link {
      display: inline-flex;
      align-items: center;
      gap: var(--space-1);
      font-size: var(--text-sm);
      font-weight: 500;
      color: var(--primary-bright);
      text-decoration: none;
    }
    .sf-grid-bool {
      display: inline-flex;
      align-items: center;
      gap: var(--space-1);
      padding: var(--space-0-5) var(--space-2);
      border-radius: var(--radius-pill);
      font-size: var(--text-sm);
      font-weight: 600;
    }
    .sf-grid-bool.is-true { background: color-mix(in srgb, var(--good) 16%, transparent); color: var(--good); }
    .sf-grid-bool.is-false { background: color-mix(in srgb, var(--muted) 16%, transparent); color: var(--muted); }
    .sf-grid-title-sub { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
    .sf-grid-title-sub__main { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .sf-grid-title-sub__sub { font-size: var(--text-sm); color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  `,
})
export class SfGridComponent {
  private readonly viewport = inject(ViewportService);
  private readonly autoId = `sf-grid-${nextGridId++}`;
  private readonly grid = viewChild<GridComponent>('gridRef');

  readonly data = input<object[]>([]);
  readonly columns = input<readonly SfGridColumn[]>([]);
  /**
   * Custom cells keyed by `templateKey ?? field`. The context has the row as `$implicit` and the
   * column as `column`, so one template can serve several columns that share a `templateKey`.
   */
  readonly cellTemplates = input<Readonly<Record<string, TemplateRef<{ $implicit: object; column?: SfGridColumn }>>>>({});
  readonly detailTemplate = input<TemplateRef<{ $implicit: object }> | null>(null);
  readonly rowTemplate = input<TemplateRef<{ $implicit: object }> | null>(null);
  readonly aggregates = input<readonly AggregateRowModel[]>([]);
  readonly options = input<SfGridOptions>({});
  readonly totalCount = input(0);
  readonly page = input(1);
  /** Eases the selected row. Does not move cells — color and the leading bar only. */
  readonly stateMotion = input(false);
  readonly rowSelected = output<RowSelectEventArgs>();
  /** Every selected record after a row is selected or deselected, including select all. */
  readonly selectionChange = output<object[]>();
  readonly cellAction = output<{ column: SfGridColumn; row: object }>();
  readonly stateChange = output<SfGridState>();
  readonly csvExport = output<void>();

  constructor() {
    effect(() => {
      const grid = this.grid();
      const extra = this.extraModel();
      if (!grid || !extra) return;
      queueMicrotask(() => {
        if (grid.isDestroyed) return;
        Object.assign(grid, extra);
        grid.dataBind();
      });
    });
  }

  protected readonly motionRefreshKey = computed(() => {
    const rows = this.data();
    const first = rows[0] as Record<string, unknown> | undefined;
    const last = rows[rows.length - 1] as Record<string, unknown> | undefined;
    const head = String(first?.['id'] ?? first?.['code'] ?? '');
    const tail = String(last?.['id'] ?? last?.['code'] ?? '');
    return `${rows.length}:${head}:${tail}`;
  });

  protected readonly gridId = computed(() => this.options().id || this.autoId);
  protected readonly sorting = computed(() => this.options().model?.allowSorting ?? this.options().sorting ?? true);
  protected readonly resizable = computed(() => this.options().model?.allowResizing ?? this.options().resizable ?? true);
  protected readonly columnChooser = computed(() => this.options().model?.showColumnChooser ?? this.options().columnChooser ?? false);
  protected readonly excelExport = computed(() => this.options().model?.allowExcelExport ?? this.options().excelExport ?? false);
  protected readonly csvExportEnabled = computed(() => this.options().csvExport ?? false);
  protected readonly pdfExport = computed(() => this.options().model?.allowPdfExport ?? this.options().pdfExport ?? false);
  protected readonly density = computed(() => this.options().density ?? 'default');
  /** Rows rise in when drawn. Off for virtual and infinite scroll, which redraw rows while scrolling. */
  protected readonly rowsMotion = computed(() => !this.virtual() && !this.infinite());
  protected readonly grouping = computed(() => this.options().model?.allowGrouping ?? this.options().grouping ?? false);
  protected readonly virtual = computed(() => this.options().model?.enableVirtualization ?? this.options().virtualScroll ?? false);
  protected readonly infinite = computed(() => {
    if (this.virtual()) return false;
    return this.options().model?.enableInfiniteScrolling ?? this.options().infiniteScroll ?? false;
  });
  protected readonly paging = computed(() => {
    const fromModel = this.options().model?.allowPaging;
    if (fromModel !== undefined) return fromModel;
    if (this.virtual() || this.infinite()) return false;
    return this.options().paging ?? true;
  });
  protected readonly rowDrag = computed(() => this.options().model?.allowRowDragAndDrop ?? this.options().rowDragDrop ?? false);
  protected readonly checkbox = computed(() => {
    if (this.options().model?.selectionSettings?.checkboxOnly) return true;
    return this.options().checkboxSelection ?? false;
  });
  protected readonly allowSelection = computed(() => this.options().model?.allowSelection ?? true);
  protected readonly gridLines = computed(() => this.options().model?.gridLines ?? 'Horizontal');
  protected readonly surfaceClass = computed(() =>
    sfSurfaceMotionClass(this.stateMotion(), this.options().model?.cssClass),
  );

  protected readonly height = computed(() => {
    const fromModel = this.options().model?.height;
    if (fromModel !== undefined) return fromModel;
    const requested = this.options().height ?? 'auto';
    if ((this.virtual() || this.infinite()) && (requested === 'auto' || requested === '100%')) return 420;
    return requested;
  });

  protected readonly rowHeight = computed<number | null>(() => {
    const fromModel = this.options().model?.rowHeight;
    if (fromModel != null) return fromModel;
    if (this.virtual() || this.infinite()) return 40;
    return null;
  });

  protected readonly serverPaging = computed(() => this.options().serverPaging ?? false);

  protected readonly dataSource = computed(() => {
    if (this.options().model?.dataSource) return this.options().model?.dataSource;
    if (this.serverPaging()) return { result: this.data(), count: this.totalCount() };
    return this.data();
  });

  protected readonly pageSettings = computed<PageSettingsModel>(() => {
    const fromModel = this.options().model?.pageSettings;
    if (fromModel) return fromModel;
    const pageSize = this.options().pageSize ?? 8;
    const rawSizes = this.options().pageSizes ?? [8, 12, 25];
    const paging = rawSizes === false ? { pageSize } : {
      pageSize,
      pageSizes: Array.from(new Set([...(Array.isArray(rawSizes) ? rawSizes : []), pageSize])).sort((a, b) => a - b),
    };
    if (!this.serverPaging()) return paging;
    return { ...paging, currentPage: this.page(), totalRecordsCount: this.totalCount() };
  });

  protected readonly frozen = computed(() => {
    const fromModel = this.options().model?.frozenColumns;
    if (fromModel !== undefined) return fromModel;
    if (this.virtual() || this.infinite()) return 0;
    const marked = this.columns().filter((col) => col.isFrozen).length;
    const requested = this.options().autoFreezeDesktop ?? marked;
    if (!requested) return 0;
    if (this.viewport.isMobile()) return 0;
    if (this.viewport.isTablet()) return Math.min(1, requested);
    return requested;
  });

  protected readonly groupSettings = computed<GroupSettingsModel>(() => this.options().model?.groupSettings ?? { showDropArea: true, showGroupedColumn: true });

  protected readonly editSettings = computed<EditSettingsModel>(() => {
    const fromModel = this.options().model?.editSettings;
    if (fromModel) return fromModel;
    const mode = this.options().editMode ?? 'None';
    if (mode === 'None') return { allowAdding: false, allowEditing: false, allowDeleting: false, mode: 'Normal' };
    return { allowAdding: true, allowEditing: true, allowDeleting: true, mode, allowEditOnDblClick: true };
  });

  protected readonly selectionSettings = computed<SelectionSettingsModel>(() => {
    const fromModel = this.options().model?.selectionSettings;
    if (fromModel) return fromModel;
    if (this.options().checkboxSelection) return { type: 'Multiple', checkboxOnly: true, persistSelection: true };
    if (this.options().clipboard) return { type: 'Multiple', mode: 'Cell' };
    return { type: 'Single', mode: 'Row' };
  });

  protected readonly contextMenuItems = computed<ContextMenuItem[] | undefined>(() => {
    const fromModel = this.options().model?.contextMenuItems;
    if (fromModel) return fromModel as ContextMenuItem[];
    if (!this.options().contextMenu) return undefined;
    const items: ContextMenuItem[] = ['AutoFit', 'AutoFitAll', 'SortAscending', 'SortDescending', 'Copy'];
    if (this.grouping()) items.push('Group', 'Ungroup');
    if (this.editSettings().allowEditing) items.push('Edit', 'Delete', 'Save', 'Cancel');
    if (this.pdfExport()) items.push('PdfExport');
    if (this.excelExport()) items.push('ExcelExport');
    if (this.csvExportEnabled()) items.push('CsvExport');
    return items;
  });

  protected readonly aggregateRows = computed<AggregateRowModel[]>(() => {
    const fromModel = this.options().model?.aggregates;
    if (fromModel) return fromModel;
    if (this.options().aggregates === false) return [];
    return [...this.aggregates()];
  });

  protected readonly projectDetail = computed(() => {
    if (this.options().model?.detailTemplate) return null;
    if (this.options().detailTemplate === false) return null;
    return this.detailTemplate();
  });

  protected readonly projectRow = computed(() => {
    if (this.options().model?.rowTemplate) return null;
    if (this.options().rowTemplate === false) return null;
    return this.rowTemplate();
  });

  protected readonly rowDropSettings = computed(() => {
    const fromModel = this.options().model?.rowDropSettings;
    if (fromModel) return fromModel;
    if (!this.rowDrag()) return undefined;
    return { targetID: this.gridId() };
  });

  protected readonly structureKey = computed(() =>
    [
      this.projectDetail() ? 1 : 0,
      this.projectRow() ? 1 : 0,
      this.checkbox() ? 1 : 0,
      this.virtual() ? 1 : 0,
      this.infinite() ? 1 : 0,
      this.editSettings().allowEditing ? (this.editSettings().mode ?? 'edit') : 'off',
      this.grouping() ? 1 : 0,
    ].join(':'),
  );

  private readonly extraModel = computed(() => {
    const model = this.options().model;
    if (!model) return null;
    const extra: Record<string, unknown> = {};
    for (const key of Object.keys(model)) {
      if (GRID_BOUND_KEYS.has(key as keyof GridModel)) continue;
      const value = model[key as keyof GridModel];
      if (value === undefined) continue;
      extra[key] = value;
    }
    return Object.keys(extra).length ? extra : null;
  });

  protected readonly toolbar = computed(() => {
    const fromModel = this.options().model?.toolbar;
    if (fromModel !== undefined) return fromModel;
    const items: (string | { text: string; id: string; prefixIcon?: string })[] = [];
    if (this.options().search) items.push('Search');
    if (this.columnChooser()) items.push('ColumnChooser');
    if (this.excelExport()) items.push('ExcelExport');
    if (this.csvExportEnabled()) items.push('CsvExport');
    if (this.pdfExport()) items.push('PdfExport');
    if (this.options().persistKey) {
      items.push({ text: 'คืนค่าเริ่มต้น', id: `${this.gridId()}_resetview`, prefixIcon: 'e-icons e-refresh' });
    }
    if (this.editSettings().allowAdding || this.editSettings().allowEditing || this.editSettings().allowDeleting) {
      items.push('Add', 'Edit', 'Delete', 'Update', 'Cancel');
    }
    return items.length ? items : undefined;
  });

  /**
   * When every visible column has a fixed width the table stops short of the card and leaves a blank strip.
   * One column (the title column, else the widest) then takes the free space and keeps its width as the minimum.
   */
  private readonly fillColumn = computed((): SfGridColumn | null => {
    const visible = this.columns().filter((col) => col.visible !== false);
    const widthOfCol = (col: SfGridColumn) => (typeof col.width === 'number' ? col.width : Number.parseFloat(String(col.width ?? '')));
    if (!visible.length || visible.some((col) => !Number.isFinite(widthOfCol(col)))) return null;
    // The first column may be frozen, so it never stretches.
    const candidates = visible.slice(1).filter((col) => !col.isFrozen);
    if (!candidates.length) return null;
    const titled = candidates.find((col) => col.cellType === 'title-sub');
    if (titled) return titled;
    return candidates.reduce((widest, col) => (widthOfCol(col) > widthOfCol(widest) ? col : widest));
  });

  protected widthOf(col: SfGridColumn): number | string {
    return col === this.fillColumn() ? 'auto' : (col.width ?? 'auto');
  }

  protected minWidthOf(col: SfGridColumn): number | string {
    if (col === this.fillColumn()) return col.minWidth ?? col.width ?? 60;
    return col.minWidth ?? 60;
  }

  protected templateFor(col: SfGridColumn): TemplateRef<{ $implicit: object; column?: SfGridColumn }> | null {
    const key = col.templateKey ?? col.field;
    if (!key) return null;
    return this.cellTemplates()[key] ?? null;
  }

  protected raw(row: object, field?: string): unknown {
    if (!field) return undefined;
    return (row as Record<string, unknown>)[field];
  }

  protected text(row: object, field?: string): string {
    const value = this.raw(row, field);
    if (value == null || value === '') return '';
    return String(value);
  }

  protected flag(row: object, field?: string): boolean {
    return Boolean(this.raw(row, field));
  }

  protected isFiniteNum(value: unknown): boolean {
    return value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value));
  }

  protected clampPct(value: unknown): number {
    const n = Number(value);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(100, n));
  }

  protected formatMetric(value: unknown, format?: string): string {
    const n = Number(value);
    if (!Number.isFinite(n)) return '—';
    if (format === 'N1') return n.toFixed(1);
    if (format === 'N2') return n.toFixed(2);
    if (format === 'N0') return Math.round(n).toString();
    return String(n);
  }

  protected formatDateVal(row: object, field: string | undefined, withTime: boolean): string {
    const value = this.raw(row, field);
    if (value == null || value === '') return '—';
    if (typeof value !== 'string' && !(value instanceof Date)) return '—';
    return withTime ? formatDateTime(value) : formatDateOnly(value);
  }

  protected httpUrl(row: object, field?: string): string | null {
    const value = this.raw(row, field);
    if (typeof value !== 'string') return null;
    const trimmed = value.trim();
    return /^https?:\/\//i.test(trimmed) ? trimmed : null;
  }

  protected badgeTone(col: SfGridColumn, row: object): BadgeTone {
    if (col.badgeTone) return col.badgeTone;
    const map = { ...DEFAULT_BADGE_TONES, ...(col.toneMap ?? {}) };
    return resolveBadgeTone(this.text(row, col.field), map, 'secondary');
  }

  protected progressColor(value: unknown): string {
    const pct = this.clampPct(value);
    if (pct >= 85) return 'var(--good)';
    if (pct >= 60) return 'var(--amber)';
    return 'var(--bad)';
  }

  protected progressGradient(value: unknown): string {
    const pct = this.clampPct(value);
    if (pct >= 85) return 'linear-gradient(90deg, #059669, #10b981)';
    if (pct >= 60) return 'linear-gradient(90deg, #d97706, #f59e0b)';
    return 'linear-gradient(90deg, #e11d48, #fb7185)';
  }

  /** Clears the row selection. */
  clearSelection(): void {
    this.grid()?.clearSelection();
    this.selectionChange.emit([]);
  }

  protected onRowSelected(event: RowSelectEventArgs): void {
    this.rowSelected.emit(event);
    this.emitSelection();
  }

  protected emitSelection(): void {
    queueMicrotask(() => {
      const grid = this.grid();
      if (!grid || grid.isDestroyed) return;
      let records = grid.getSelectedRecords() as object[];
      if (!records.length) {
        // Without a primary key column the grid cannot keep records across pages; fall back to the current page.
        const view = grid.getCurrentViewRecords() as object[];
        records = grid.getSelectedRowIndexes().map((index) => view[index]).filter((row): row is object => !!row);
      }
      this.selectionChange.emit([...records]);
    });
  }

  protected onCellAction(event: Event, column: SfGridColumn, row: object): void {
    event.stopPropagation();
    this.cellAction.emit({ column, row });
  }

  protected onToolbarClick(args: { item?: { id?: string } }): void {
    const itemId = args.item?.id ?? '';
    const fileName = this.options().exportFileName || this.gridId();
    const grid = this.grid();
    if (!grid) return;
    if (itemId.endsWith('_excelexport')) {
      grid.excelExport({ fileName: `${fileName}.xlsx` });
      return;
    }
    if (itemId.endsWith('_csvexport')) {
      if (this.options().csvExportExternal) {
        this.csvExport.emit();
        return;
      }
      grid.csvExport({ fileName: `${fileName}.csv` });
      return;
    }
    if (itemId.endsWith('_pdfexport')) {
      grid.pdfExport({ fileName: `${fileName}.pdf` });
      return;
    }
    if (itemId.endsWith('_resetview') || itemId.endsWith('_reset')) {
      this.resetPersistedView();
    }
  }

  protected onDataStateChange(args: {
    skip?: number;
    take?: number;
    sorted?: { name?: string; direction?: string }[];
    search?: { key?: string }[];
    action?: { requestType?: string; searchString?: string };
  }): void {
    if (!this.serverPaging()) return;
    const pageSize = args.take || this.options().pageSize || 8;
    const page = Math.floor((args.skip ?? 0) / pageSize) + 1;
    const sort = args.sorted?.[0];
    const searching = args.action?.requestType === 'searching';
    const search = searching
      ? (args.search?.[0]?.key ?? args.action?.searchString ?? '')
      : args.search?.[0]?.key;
    this.stateChange.emit({
      page,
      pageSize,
      sort: sort?.name,
      sortDir: sort?.direction === 'descending' || sort?.direction === 'Descending' ? 'desc' : sort?.name ? 'asc' : undefined,
      search,
    });
    this.savePersistedView();
  }

  protected onCreated(): void {
    const grid = this.grid();
    if (grid && this.serverPaging()) {
      grid.dataStateChange.subscribe(
        (args: {
          skip?: number;
          take?: number;
          sorted?: { name?: string; direction?: string }[];
          search?: { key?: string }[];
          action?: { requestType?: string; searchString?: string };
        }) => this.onDataStateChange(args),
      );
    }
    this.restorePersistedView();
  }

  protected onActionComplete(args: { requestType?: string }): void {
    const type = args.requestType ?? '';
    if (['sorting', 'filtering', 'searching', 'columnstate', 'reorder'].includes(type)) {
      this.savePersistedView();
    }
  }

  private persistStorageKey(): string | null {
    const key = this.options().persistKey?.trim();
    return key ? `es-grid-${key}` : null;
  }

  private restorePersistedView(): void {
    const storageKey = this.persistStorageKey();
    const grid = this.grid();
    if (!storageKey || !grid) return;
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return;
      const saved = JSON.parse(raw) as GridPersistState;
      if (saved.hidden?.length) {
        for (const column of grid.getColumns()) {
          if (column.field) column.visible = !saved.hidden.includes(column.field);
        }
        grid.refreshColumns();
      }
      if (saved.sort?.field) grid.sortColumn(saved.sort.field, saved.sort.dir);
      if (saved.search) grid.search(saved.search);
    } catch {
      /* ignore */
    }
  }

  private savePersistedView(): void {
    const storageKey = this.persistStorageKey();
    const grid = this.grid();
    if (!storageKey || !grid) return;
    const hidden = grid.getColumns().filter((column) => column.field && column.visible === false).map((column) => column.field as string);
    const sorted = grid.sortSettings?.columns?.[0];
    const state: GridPersistState = {
      hidden,
      sort: sorted?.field ? { field: sorted.field, dir: sorted.direction === 'Descending' ? 'Descending' : 'Ascending' } : undefined,
      search: grid.searchSettings?.key || undefined,
    };
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }

  private resetPersistedView(): void {
    const storageKey = this.persistStorageKey();
    const grid = this.grid();
    if (storageKey) {
      try {
        localStorage.removeItem(storageKey);
      } catch {
        /* ignore */
      }
    }
    if (!grid) return;
    grid.clearSorting();
    grid.search('');
    for (const column of grid.getColumns()) column.visible = true;
    grid.refreshColumns();
    if (this.serverPaging()) {
      this.stateChange.emit({
        page: 1,
        pageSize: this.options().pageSize ?? 8,
        search: '',
      });
    }
  }
}
