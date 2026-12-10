import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  ViewChild,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import {
  ColumnChooserService,
  ExcelExportService,
  FilterService,
  FreezeService,
  GridComponent,
  GridModule,
  PageService,
  PageSettingsModel,
  ResizeService,
  RowSelectEventArgs,
  SearchService,
  SortService,
  ToolbarService,
} from '@syncfusion/ej2-angular-grids';
import { ViewportService } from '../../../core/viewport.service';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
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
}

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
}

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

const DEFAULT_BADGE_TONES: Record<string, BadgeTone> = {
  ร่าง: 'secondary',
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
      <div class="sf-grid-host" [attr.data-density]="density()">
        <ejs-grid
          #gridRef
          [id]="gridId()"
          [dataSource]="data()"
          [allowPaging]="paging()"
          [pageSettings]="pageSettings()"
          [allowSorting]="sorting()"
          [allowResizing]="resizable()"
          [showColumnChooser]="columnChooser()"
          [allowExcelExport]="excelExport() || csvExport()"
          [frozenColumns]="frozen()"
          [toolbar]="toolbar()"
          [height]="height()"
          gridLines="Horizontal"
          (toolbarClick)="onToolbarClick($event)"
          (rowSelected)="rowSelected.emit($event)"
        >
          <e-columns>
            @for (col of columns(); track col.field || col.headerText) {
              <e-column
                [field]="col.field ?? ''"
                [headerText]="col.headerText"
                [width]="col.width ?? 'auto'"
                [minWidth]="col.minWidth ?? 60"
                [textAlign]="col.textAlign ?? 'Left'"
                [format]="col.format!"
                [type]="col.type!"
                [visible]="col.visible ?? true"
                [allowFiltering]="col.allowFiltering ?? true"
                [allowSorting]="col.allowSorting ?? true"
                [isPrimaryKey]="col.isPrimaryKey ?? false"
              >
                @if (col.cellType || templateFor(col)) {
                  <ng-template #template let-row>
                    @if (templateFor(col); as tpl) {
                      <ng-container [ngTemplateOutlet]="tpl" [ngTemplateOutletContext]="{ $implicit: row }" />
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
      </div>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .sf-grid-host { min-width: 0; overflow: auto; }
    .sf-grid-host[data-density='compact'] ::ng-deep .e-grid .e-rowcell,
    .sf-grid-host[data-density='compact'] ::ng-deep .e-grid .e-headercell {
      padding-top: 6px !important;
      padding-bottom: 6px !important;
      font-size: 12.5px;
    }
    .sf-grid-host[data-density='comfortable'] ::ng-deep .e-grid .e-rowcell {
      padding-top: 13px !important;
      padding-bottom: 13px !important;
    }
    .sf-grid-progress { display: flex; align-items: center; gap: 8px; min-width: 84px; }
    .sf-grid-progress__val { font-variant-numeric: tabular-nums; font-weight: 700; font-size: 12.5px; min-width: 36px; text-align: right; }
    .sf-grid-progress__track { flex: 1; height: 6px; border-radius: 999px; background: var(--surface-track); overflow: hidden; }
    .sf-grid-progress__fill { display: block; height: 100%; border-radius: 999px; }
    .sf-grid-metric { font-variant-numeric: tabular-nums; font-weight: 600; }
    .sf-grid-muted { color: var(--muted); }
    .sf-grid-date { font-size: 13px; font-variant-numeric: tabular-nums; color: var(--muted); white-space: nowrap; }
    .sf-grid-code {
      display: inline-block;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      padding: 2px 6px;
      border-radius: 6px;
      font-family: ui-monospace, monospace;
      font-size: 12px;
      background: rgba(148, 163, 184, 0.14);
      color: var(--ink);
      text-decoration: none;
    }
    .sf-grid-code--link { color: var(--primary-bright); }
    .sf-grid-ext-link {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 13px;
      font-weight: 500;
      color: var(--primary-bright);
      text-decoration: none;
    }
    .sf-grid-bool {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
    }
    .sf-grid-bool.is-true { background: rgba(16, 185, 129, 0.14); color: var(--good); }
    .sf-grid-bool.is-false { background: rgba(148, 163, 184, 0.14); color: var(--muted); }
    .sf-grid-title-sub { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
    .sf-grid-title-sub__main { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .sf-grid-title-sub__sub { font-size: 12px; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  `,
})
export class SfGridComponent {
  private readonly viewport = inject(ViewportService);
  private readonly autoId = `sf-grid-${nextGridId++}`;

  @ViewChild('gridRef') private gridRef?: GridComponent;

  readonly data = input<object[]>([]);
  readonly columns = input<readonly SfGridColumn[]>([]);
  readonly cellTemplates = input<Readonly<Record<string, TemplateRef<{ $implicit: object }>>>>({});
  readonly options = input<SfGridOptions>({});
  readonly rowSelected = output<RowSelectEventArgs>();
  readonly cellAction = output<{ column: SfGridColumn; row: object }>();

  protected readonly motionRefreshKey = computed(() => {
    const rows = this.data();
    const first = rows[0] as Record<string, unknown> | undefined;
    const last = rows[rows.length - 1] as Record<string, unknown> | undefined;
    const head = String(first?.['id'] ?? first?.['code'] ?? '');
    const tail = String(last?.['id'] ?? last?.['code'] ?? '');
    return `${rows.length}:${head}:${tail}`;
  });

  protected readonly gridId = computed(() => this.options().id || this.autoId);
  protected readonly paging = computed(() => this.options().paging ?? true);
  protected readonly sorting = computed(() => this.options().sorting ?? true);
  protected readonly resizable = computed(() => this.options().resizable ?? true);
  protected readonly columnChooser = computed(() => this.options().columnChooser ?? false);
  protected readonly excelExport = computed(() => this.options().excelExport ?? false);
  protected readonly csvExport = computed(() => this.options().csvExport ?? false);
  protected readonly height = computed(() => this.options().height ?? 'auto');
  protected readonly density = computed(() => this.options().density ?? 'default');

  protected readonly pageSettings = computed<PageSettingsModel>(() => {
    const pageSize = this.options().pageSize ?? 8;
    const rawSizes = this.options().pageSizes ?? [8, 12, 25];
    if (rawSizes === false) return { pageSize };
    const pageSizes = Array.from(new Set([...(Array.isArray(rawSizes) ? rawSizes : []), pageSize])).sort((a, b) => a - b);
    return { pageSize, pageSizes };
  });

  protected readonly frozen = computed(() => {
    const marked = this.columns().filter((col) => col.isFrozen).length;
    const requested = this.options().autoFreezeDesktop ?? marked;
    if (!requested) return 0;
    if (this.viewport.isMobile()) return 0;
    if (this.viewport.isTablet()) return Math.min(1, requested);
    return requested;
  });

  protected readonly toolbar = computed(() => {
    const items: string[] = [];
    if (this.options().search) items.push('Search');
    if (this.columnChooser()) items.push('ColumnChooser');
    if (this.excelExport()) items.push('ExcelExport');
    if (this.csvExport()) items.push('CsvExport');
    return items.length ? items : undefined;
  });

  protected templateFor(col: SfGridColumn): TemplateRef<{ $implicit: object }> | null {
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

  protected onCellAction(event: Event, column: SfGridColumn, row: object): void {
    event.stopPropagation();
    this.cellAction.emit({ column, row });
  }

  protected onToolbarClick(args: { item?: { id?: string } }): void {
    const itemId = args.item?.id ?? '';
    const fileName = this.options().exportFileName || this.gridId();
    if (itemId.endsWith('_excelexport')) {
      this.gridRef?.excelExport({ fileName: `${fileName}.xlsx` });
      return;
    }
    if (itemId.endsWith('_csvexport')) {
      this.gridRef?.csvExport({ fileName: `${fileName}.csv` });
    }
  }
}
