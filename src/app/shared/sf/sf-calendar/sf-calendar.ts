import { ChangeDetectionStrategy, Component, computed, input, output, viewChild } from '@angular/core';
import {
  CalendarComponent,
  CalendarModel,
  CalendarModule,
  CalendarType,
  CalendarView,
  ChangedEventArgs,
  IslamicService,
  RenderDayCellEventArgs,
} from '@syncfusion/ej2-angular-calendars';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { sfPick, watchSfOptions } from '../sf-pass';

const OPEN_MIN = new Date(1900, 0, 1);
const OPEN_MAX = new Date(2099, 11, 31);

const BOUND = [
  'value',
  'values',
  'min',
  'max',
  'enabled',
  'firstDayOfWeek',
  'calendarMode',
  'start',
  'depth',
  'weekNumber',
  'showTodayButton',
  'isMultiSelection',
  'change',
  'renderDayCell',
] as const;

export type SfCalendarDayGuard = (date: Date) => boolean;

/** Islamic calendar mode. Add this on the host that renders `app-sf-calendar`. */
export const SF_CALENDAR_ISLAMIC_PROVIDERS = [IslamicService];

@Component({
  selector: 'app-sf-calendar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CalendarModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="fade-up">
      <ejs-calendar
        [value]="resolvedValue()"
        [values]="resolvedValues()"
        [min]="resolvedMin()"
        [max]="resolvedMax()"
        [enabled]="resolvedEnabled()"
        [firstDayOfWeek]="resolvedFirstDay()"
        [calendarMode]="resolvedMode()"
        [start]="resolvedStart()"
        [depth]="resolvedDepth()"
        [weekNumber]="resolvedWeekNumber()"
        [showTodayButton]="resolvedToday()"
        [isMultiSelection]="resolvedMulti()"
        (change)="onChange($event)"
        (renderDayCell)="onRenderDayCell($event)"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
  `,
})
export class SfCalendarComponent {
  readonly value = input<Date | null>(null);
  readonly values = input<readonly Date[] | null>(null);
  readonly min = input<Date | null>(null);
  readonly max = input<Date | null>(null);
  readonly enabled = input(true);
  readonly firstDayOfWeek = input(1);
  readonly calendarMode = input<CalendarType>('Gregorian');
  readonly start = input<CalendarView>('Month');
  readonly depth = input<CalendarView>('Month');
  readonly weekNumber = input(false);
  readonly showTodayButton = input(true);
  readonly isMultiSelection = input(false);
  /** Return true to mark that day disabled. Ignored when `options.renderDayCell` is set. */
  readonly disableDay = input<SfCalendarDayGuard | null>(null);
  readonly options = input<Partial<CalendarModel>>({});
  readonly motion = input<MotionInput>(undefined);
  readonly valueChange = output<Date | null>();
  readonly valuesChange = output<Date[]>();

  private readonly calendar = viewChild(CalendarComponent);

  constructor() {
    watchSfOptions(this.calendar, this.options, BOUND);
  }

  protected readonly resolvedValue = computed(() => copyDate(sfPick(this.options(), 'value', this.value())));
  protected readonly resolvedValues = computed(() => copyDates(sfPick(this.options(), 'values', this.values())));
  protected readonly resolvedMin = computed(() => copyDate(sfPick(this.options(), 'min', this.min())) ?? OPEN_MIN);
  protected readonly resolvedMax = computed(() => copyDate(sfPick(this.options(), 'max', this.max())) ?? OPEN_MAX);
  protected readonly resolvedEnabled = computed(() => sfPick(this.options(), 'enabled', this.enabled()));
  protected readonly resolvedFirstDay = computed(() => sfPick(this.options(), 'firstDayOfWeek', this.firstDayOfWeek()));
  protected readonly resolvedMode = computed(() => sfPick(this.options(), 'calendarMode', this.calendarMode()));
  protected readonly resolvedStart = computed(() => sfPick(this.options(), 'start', this.start()));
  protected readonly resolvedDepth = computed(() => sfPick(this.options(), 'depth', this.depth()));
  protected readonly resolvedWeekNumber = computed(() => sfPick(this.options(), 'weekNumber', this.weekNumber()));
  protected readonly resolvedToday = computed(() => sfPick(this.options(), 'showTodayButton', this.showTodayButton()));
  protected readonly resolvedMulti = computed(() => sfPick(this.options(), 'isMultiSelection', this.isMultiSelection()));

  protected onChange(event: ChangedEventArgs): void {
    this.options().change?.(event);
    this.valueChange.emit(event.value ?? null);
    if (event.values) this.valuesChange.emit(event.values.map((date) => new Date(date)));
  }

  protected onRenderDayCell(args: RenderDayCellEventArgs): void {
    const custom = this.options().renderDayCell;
    if (custom) {
      custom(args);
      return;
    }
    const disable = this.disableDay();
    if (disable && args.date && disable(args.date)) args.isDisabled = true;
  }
}

function copyDate(value: Date | null | undefined): Date | null {
  return value ? new Date(value) : null;
}

function copyDates(value: readonly Date[] | null | undefined): Date[] {
  return value ? value.map((date) => new Date(date)) : [];
}
