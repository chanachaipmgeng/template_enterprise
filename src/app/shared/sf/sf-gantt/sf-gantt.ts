import { ChangeDetectionStrategy, Component, computed, input, viewChild } from '@angular/core';
import {
  ColumnModel,
  CriticalPathService,
  DayMarkersService,
  EditService,
  EditSettingsModel,
  ExcelExportService,
  GanttComponent,
  GanttModule,
  GanttModel,
  PdfExportService,
  ResourceFieldsModel,
  SelectionService,
  TaskFieldsModel,
  TimelineSettingsModel,
  ToolbarService,
} from '@syncfusion/ej2-angular-gantt';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { sfHas, sfOption, watchSfOptions } from '../sf-options';

const DEFAULT_COLUMNS: ColumnModel[] = [
  { field: 'id', width: 72 },
  { field: 'name', width: 200 },
  { field: 'start', width: 120, type: 'date', format: 'dd/MM/yyyy' },
  { field: 'duration', width: 90 },
  { field: 'progress', width: 90 },
  { field: 'predecessor', width: 120 },
];

const DEFAULT_TASK_FIELDS: TaskFieldsModel = {
  id: 'id',
  name: 'name',
  startDate: 'start',
  endDate: 'end',
  duration: 'duration',
  progress: 'progress',
  dependency: 'predecessor',
  child: 'children',
  baselineStartDate: 'baselineStart',
  baselineEndDate: 'baselineEnd',
  resourceInfo: 'resources',
};

const DEFAULT_RESOURCE_FIELDS: ResourceFieldsModel = {
  id: 'id',
  name: 'name',
  unit: 'unit',
  group: 'group',
};

const DEFAULT_TIMELINE: TimelineSettingsModel = {
  timelineUnitSize: 52,
  weekStartDay: 1,
  topTier: { unit: 'Week', format: 'dd MMM' },
  bottomTier: { unit: 'Day', format: 'dd' },
};

const DEFAULT_EDIT: EditSettingsModel = {
  allowAdding: false,
  allowEditing: false,
  allowDeleting: false,
  allowTaskbarEditing: false,
  mode: 'Auto',
};

const FALLBACK_START = new Date(2026, 11, 1);
const FALLBACK_END = new Date(2026, 11, 31);

const BOUND = [
  'height',
  'width',
  'dataSource',
  'taskFields',
  'columns',
  'timelineSettings',
  'treeColumnIndex',
  'allowSelection',
  'highlightWeekends',
  'dateFormat',
  'projectStartDate',
  'projectEndDate',
  'editSettings',
  'toolbar',
  'resources',
  'resourceFields',
  'resourceIDMapping',
  'resourceNameMapping',
  'renderBaseline',
  'enableCriticalPath',
  'allowExcelExport',
  'allowPdfExport',
] as const;

export interface SfGanttResource {
  id: number | string;
  name: string;
  unit?: number;
  group?: string;
}

export interface SfGanttTask {
  id: number;
  name: string;
  start?: Date;
  end?: Date;
  duration?: number;
  progress?: number;
  predecessor?: string;
  baselineStart?: Date;
  baselineEnd?: Date;
  resources?: readonly (number | string)[];
  children?: SfGanttTask[];
}

/** Dialog and taskbar editing. */
export const SF_GANTT_EDIT_PROVIDERS = [EditService];
/** Toolbar items, including ZoomIn, ZoomOut, and ZoomToFit. */
export const SF_GANTT_TOOLBAR_PROVIDERS = [ToolbarService];
export const SF_GANTT_CRITICAL_PATH_PROVIDERS = [CriticalPathService];
export const SF_GANTT_EXCEL_EXPORT_PROVIDERS = [ExcelExportService];
export const SF_GANTT_PDF_EXPORT_PROVIDERS = [PdfExportService];

@Component({
  selector: 'app-sf-gantt',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [GanttModule, MotionWrapperComponent],
  providers: [SelectionService, DayMarkersService],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <ejs-gantt
        [width]="resolvedWidth()"
        [height]="resolvedHeight()"
        [dataSource]="rows()"
        [taskFields]="resolvedTaskFields()"
        [columns]="resolvedColumns()"
        [timelineSettings]="resolvedTimeline()"
        [treeColumnIndex]="resolvedTreeColumn()"
        [allowSelection]="resolvedSelection()"
        [highlightWeekends]="resolvedWeekends()"
        [dateFormat]="resolvedDateFormat()"
        [projectStartDate]="rangeStart()"
        [projectEndDate]="rangeEnd()"
        [editSettings]="resolvedEdit()"
        [toolbar]="resolvedToolbar()"
        [resources]="resolvedResources()"
        [resourceFields]="resolvedResourceFields()"
        [resourceIDMapping]="resolvedResourceId()"
        [resourceNameMapping]="resolvedResourceName()"
        [renderBaseline]="resolvedBaseline()"
        [enableCriticalPath]="resolvedCriticalPath()"
        [allowExcelExport]="resolvedExcel()"
        [allowPdfExport]="resolvedPdf()"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
  `,
})
export class SfGanttComponent {
  readonly tasks = input<readonly SfGanttTask[]>([]);
  readonly height = input<string | number>('440px');
  readonly projectStart = input<Date | undefined>(undefined);
  readonly projectEnd = input<Date | undefined>(undefined);
  readonly editSettings = input<EditSettingsModel>({});
  readonly toolbar = input<readonly string[]>([]);
  readonly resources = input<readonly SfGanttResource[]>([]);
  readonly timelineSettings = input<TimelineSettingsModel | null>(null);
  readonly renderBaseline = input(false);
  readonly enableCriticalPath = input(false);
  readonly allowExcelExport = input(false);
  readonly allowPdfExport = input(false);
  readonly options = input<Partial<GanttModel>>({});
  readonly motion = input<MotionInput>('none');

  private readonly gantt = viewChild(GanttComponent);

  constructor() {
    watchSfOptions(this.gantt, this.options, BOUND);
  }

  protected readonly resolvedWidth = computed(() => sfOption(this.options(), 'width', '100%'));
  protected readonly resolvedHeight = computed(() => sfOption(this.options(), 'height', this.height()));
  protected readonly resolvedTreeColumn = computed(() => sfOption(this.options(), 'treeColumnIndex', 1));
  protected readonly resolvedSelection = computed(() => sfOption(this.options(), 'allowSelection', true));
  protected readonly resolvedWeekends = computed(() => sfOption(this.options(), 'highlightWeekends', true));
  protected readonly resolvedDateFormat = computed(() => sfOption(this.options(), 'dateFormat', 'dd MMM y'));
  protected readonly resolvedBaseline = computed(() => sfOption(this.options(), 'renderBaseline', this.renderBaseline()));
  protected readonly resolvedCriticalPath = computed(() => sfOption(this.options(), 'enableCriticalPath', this.enableCriticalPath()));
  protected readonly resolvedExcel = computed(() => sfOption(this.options(), 'allowExcelExport', this.allowExcelExport()));
  protected readonly resolvedPdf = computed(() => sfOption(this.options(), 'allowPdfExport', this.allowPdfExport()));
  protected readonly resolvedResourceId = computed(() => sfOption(this.options(), 'resourceIDMapping', 'id'));
  protected readonly resolvedResourceName = computed(() => sfOption(this.options(), 'resourceNameMapping', 'name'));
  protected readonly resolvedTaskFields = computed(() => ({ ...DEFAULT_TASK_FIELDS, ...this.options().taskFields }));
  protected readonly resolvedResourceFields = computed(() => ({
    ...DEFAULT_RESOURCE_FIELDS,
    ...this.options().resourceFields,
  }));
  protected readonly resolvedEdit = computed(() => ({
    ...DEFAULT_EDIT,
    ...this.editSettings(),
    ...this.options().editSettings,
  }));
  protected readonly resolvedTimeline = computed(() => {
    const custom = this.timelineSettings();
    const over = this.options().timelineSettings;
    return {
      ...DEFAULT_TIMELINE,
      ...custom,
      ...over,
      topTier: { ...DEFAULT_TIMELINE.topTier, ...custom?.topTier, ...over?.topTier },
      bottomTier: { ...DEFAULT_TIMELINE.bottomTier, ...custom?.bottomTier, ...over?.bottomTier },
    };
  });
  protected readonly rangeStart = computed(() => {
    if (sfHas(this.options(), 'projectStartDate')) return this.options().projectStartDate ?? FALLBACK_START;
    return this.projectStart() ?? FALLBACK_START;
  });
  protected readonly rangeEnd = computed(() => {
    if (sfHas(this.options(), 'projectEndDate')) return this.options().projectEndDate ?? FALLBACK_END;
    return this.projectEnd() ?? FALLBACK_END;
  });
  protected readonly resolvedToolbar = computed(() => {
    if (sfHas(this.options(), 'toolbar')) return [...(this.options().toolbar ?? [])];
    return [...this.toolbar()];
  });
  protected readonly resolvedResources = computed(() => {
    if (sfHas(this.options(), 'resources') && this.options().resources != null) return this.options().resources;
    return this.resources().map((resource) => ({ ...resource }));
  });
  protected readonly resolvedColumns = computed(() => {
    const custom = this.options().columns;
    if (custom?.length) return custom;
    const columns = DEFAULT_COLUMNS.map((column) => ({ ...column }));
    const resources = this.resolvedResources();
    if (Array.isArray(resources) && resources.length) columns.push({ field: 'resources', width: 140 });
    return columns;
  });
  protected readonly rows = computed(() => {
    if (sfHas(this.options(), 'dataSource') && this.options().dataSource != null) return this.options().dataSource;
    return cloneTasks(this.tasks());
  });

  excelExport(...args: Parameters<GanttComponent['excelExport']>): ReturnType<GanttComponent['excelExport']> | undefined {
    return this.gantt()?.excelExport(...args);
  }

  pdfExport(...args: Parameters<GanttComponent['pdfExport']>): ReturnType<GanttComponent['pdfExport']> | undefined {
    return this.gantt()?.pdfExport(...args);
  }
}

function cloneTasks(tasks: readonly SfGanttTask[]): Record<string, unknown>[] {
  return tasks.map((task) => {
    const row: Record<string, unknown> = {
      id: task.id,
      name: task.name,
      start: task.start ? new Date(task.start) : undefined,
      end: task.end ? new Date(task.end) : undefined,
      duration: task.duration,
      progress: task.progress ?? 0,
      predecessor: task.predecessor,
      baselineStart: task.baselineStart ? new Date(task.baselineStart) : undefined,
      baselineEnd: task.baselineEnd ? new Date(task.baselineEnd) : undefined,
      resources: task.resources ? [...task.resources] : undefined,
    };
    if (task.children?.length) row['children'] = cloneTasks(task.children);
    return row;
  });
}
