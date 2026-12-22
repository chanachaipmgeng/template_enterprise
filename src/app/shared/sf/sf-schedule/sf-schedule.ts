import { ChangeDetectionStrategy, Component, computed, input, viewChild } from '@angular/core';
import {
  AgendaService,
  DayService,
  DragAndDropService,
  EventSettingsModel,
  ExcelExportService,
  ExportOptions,
  FieldModel,
  GroupModel,
  ICalendarExportService,
  ICalendarImportService,
  MonthAgendaService,
  MonthService,
  QuickInfoTemplatesModel,
  ResizeService,
  ResourcesModel,
  ScheduleComponent,
  ScheduleModel,
  ScheduleModule,
  TimelineMonthService,
  TimelineViewsService,
  TimelineYearService,
  View,
  WeekService,
  WorkHoursModel,
  WorkWeekService,
  YearService,
} from '@syncfusion/ej2-angular-schedule';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { sfSurfaceMotionClass } from '../../motion/sf-surface-motion';
import { sfHas, sfOption, watchSfOptions } from '../sf-options';

const DEFAULT_VIEWS: SfScheduleView[] = ['Day', 'Week', 'Month', 'Agenda'];

const SCHEDULE_FIELDS: FieldModel = {
  id: 'Id',
  subject: { name: 'Subject' },
  startTime: { name: 'StartTime' },
  endTime: { name: 'EndTime' },
  isAllDay: { name: 'IsAllDay' },
  location: { name: 'Location' },
  description: { name: 'Description' },
  recurrenceRule: { name: 'RecurrenceRule' },
  recurrenceID: { name: 'RecurrenceID' },
  recurrenceException: { name: 'RecurrenceException' },
};

const BOUND = [
  'height',
  'width',
  'selectedDate',
  'currentView',
  'views',
  'readonly',
  'firstDayOfWeek',
  'eventSettings',
  'allowDragAndDrop',
  'allowResizing',
  'workHours',
  'startHour',
  'endHour',
  'showQuickInfo',
  'quickInfoTemplates',
  'group',
  'resources',
  'cssClass',
] as const;

export type SfScheduleView = View;

export interface SfScheduleEvent {
  Id: number | string;
  Subject: string;
  StartTime: Date;
  EndTime: Date;
  IsAllDay?: boolean;
  Location?: string;
  Description?: string;
  RecurrenceRule?: string;
  RecurrenceID?: number | string;
  RecurrenceException?: string;
  [field: string]: unknown;
}

/** Timeline day, week, work week, month, and year. */
export const SF_SCHEDULE_TIMELINE_PROVIDERS = [TimelineViewsService, TimelineMonthService, TimelineYearService];
export const SF_SCHEDULE_WORKWEEK_PROVIDERS = [WorkWeekService];
export const SF_SCHEDULE_YEAR_PROVIDERS = [YearService];
export const SF_SCHEDULE_MONTH_AGENDA_PROVIDERS = [MonthAgendaService];
/** Drag and resize. Turn `readonly` off as well. */
export const SF_SCHEDULE_EDIT_PROVIDERS = [DragAndDropService, ResizeService];
/** `exportToExcel` and `exportToICalendar`. */
export const SF_SCHEDULE_EXPORT_PROVIDERS = [ExcelExportService, ICalendarExportService, ICalendarImportService];

@Component({
  selector: 'app-sf-schedule',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ScheduleModule, MotionWrapperComponent],
  providers: [DayService, WeekService, MonthService, AgendaService],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <ejs-schedule
        [width]="resolvedWidth()"
        [height]="resolvedHeight()"
        [selectedDate]="resolvedSelectedDate()"
        [currentView]="resolvedView()"
        [views]="resolvedViews()"
        [eventSettings]="eventSettings()"
        [readonly]="resolvedReadonly()"
        [firstDayOfWeek]="resolvedFirstDay()"
        [allowDragAndDrop]="resolvedDrag()"
        [allowResizing]="resolvedResize()"
        [workHours]="resolvedWorkHours()"
        [startHour]="resolvedStartHour()"
        [endHour]="resolvedEndHour()"
        [showQuickInfo]="resolvedQuickInfoOn()"
        [quickInfoTemplates]="resolvedQuickInfo()"
        [group]="resolvedGroup()"
        [resources]="resolvedResources()"
        [cssClass]="surfaceClass()"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
  `,
})
export class SfScheduleComponent {
  readonly events = input<readonly SfScheduleEvent[]>([]);
  readonly selectedDate = input(new Date());
  readonly currentView = input<SfScheduleView>('Week');
  readonly views = input<readonly SfScheduleView[] | null>(null);
  readonly height = input<string | number>('460px');
  readonly readonly = input(true);
  readonly allowDragAndDrop = input(false);
  readonly allowResizing = input(false);
  readonly workHours = input<WorkHoursModel>({ highlight: true, start: '09:00', end: '18:00' });
  readonly startHour = input('00:00');
  readonly endHour = input('24:00');
  readonly showQuickInfo = input(true);
  readonly quickInfoTemplates = input<QuickInfoTemplatesModel | null>(null);
  readonly resources = input<readonly ResourcesModel[]>([]);
  readonly group = input<GroupModel | null>(null);
  readonly firstDayOfWeek = input(1);
  readonly options = input<Partial<ScheduleModel>>({});
  readonly motion = input<MotionInput>('none');
  /** Eases the selected appointment and cell. Does not transition position or size. */
  readonly stateMotion = input(false);

  private readonly schedule = viewChild(ScheduleComponent);

  constructor() {
    watchSfOptions(this.schedule, this.options, BOUND);
  }

  protected readonly surfaceClass = computed(() =>
    sfSurfaceMotionClass(this.stateMotion(), typeof this.options().cssClass === 'string' ? this.options().cssClass : ''),
  );
  protected readonly resolvedWidth = computed(() => sfOption(this.options(), 'width', '100%'));
  protected readonly resolvedHeight = computed(() => sfOption(this.options(), 'height', this.height()));
  protected readonly resolvedSelectedDate = computed(() => new Date(sfOption(this.options(), 'selectedDate', this.selectedDate())));
  protected readonly resolvedView = computed(() => sfOption(this.options(), 'currentView', this.currentView()));
  protected readonly resolvedReadonly = computed(() => sfOption(this.options(), 'readonly', this.readonly()));
  protected readonly resolvedFirstDay = computed(() => sfOption(this.options(), 'firstDayOfWeek', this.firstDayOfWeek()));
  protected readonly resolvedDrag = computed(() => sfOption(this.options(), 'allowDragAndDrop', this.allowDragAndDrop()));
  protected readonly resolvedResize = computed(() => sfOption(this.options(), 'allowResizing', this.allowResizing()));
  protected readonly resolvedWorkHours = computed(() => sfOption(this.options(), 'workHours', this.workHours()));
  protected readonly resolvedStartHour = computed(() => sfOption(this.options(), 'startHour', this.startHour()));
  protected readonly resolvedEndHour = computed(() => sfOption(this.options(), 'endHour', this.endHour()));
  protected readonly resolvedQuickInfoOn = computed(() => sfOption(this.options(), 'showQuickInfo', this.showQuickInfo()));
  protected readonly resolvedQuickInfo = computed(() => {
    if (sfHas(this.options(), 'quickInfoTemplates')) return this.options().quickInfoTemplates;
    return this.quickInfoTemplates() ?? undefined;
  });

  protected readonly resolvedViews = computed(() => {
    const fromOptions = this.options().views;
    if (fromOptions && fromOptions.length) return fromOptions;
    const selected = this.views();
    const views: SfScheduleView[] = selected ? [...selected] : [...DEFAULT_VIEWS];
    const current = this.resolvedView();
    if (!views.includes(current)) views.push(current);
    return views;
  });

  protected readonly resolvedResources = computed(() => {
    if (sfHas(this.options(), 'resources') && this.options().resources) return this.options().resources;
    return this.resources().map((resource) => ({ ...resource }));
  });

  protected readonly resolvedGroup = computed<GroupModel>(() => {
    const fromOptions = this.options().group;
    if (fromOptions) return fromOptions;
    const explicit = this.group();
    if (explicit) return explicit;
    const names = (this.resolvedResources() ?? [])
      .map((resource) => resource.name)
      .filter((name): name is string => typeof name === 'string' && name.length > 0);
    return names.length ? { resources: names } : {};
  });

  protected readonly eventSettings = computed<EventSettingsModel>(() => {
    const extra = this.options().eventSettings ?? {};
    return {
      ...extra,
      fields: { ...SCHEDULE_FIELDS, ...extra.fields },
      dataSource: extra.dataSource ?? this.events().map(cloneScheduleEvent),
    };
  });

  exportToExcel(options?: ExportOptions): void {
    this.schedule()?.exportToExcel(options);
  }

  exportToICalendar(fileName?: string, customData?: Record<string, any>[]): void {
    this.schedule()?.exportToICalendar(fileName, customData);
  }
}

function cloneScheduleEvent(event: SfScheduleEvent): Record<string, any> {
  const copy: Record<string, any> = { ...event };
  copy['StartTime'] = new Date(event.StartTime);
  copy['EndTime'] = new Date(event.EndTime);
  if (copy['IsAllDay'] == null) copy['IsAllDay'] = false;
  return copy;
}
