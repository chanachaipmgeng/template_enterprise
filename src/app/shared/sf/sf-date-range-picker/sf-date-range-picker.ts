import { ChangeDetectionStrategy, Component, computed, input, model, viewChild } from '@angular/core';
import type { FloatLabelType } from '@syncfusion/ej2-inputs';
import {
  ClearedEventArgs,
  DateRange,
  DateRangePickerComponent,
  DateRangePickerModel,
  DateRangePickerModule,
  PresetsModel,
  RangeEventArgs,
} from '@syncfusion/ej2-angular-calendars';
import { sfHas, sfPick, watchSfOptions } from '../sf-pass';

const OPEN_MIN = new Date(1900, 0, 1);
const OPEN_MAX = new Date(2099, 11, 31);

const BOUND = [
  'value',
  'startDate',
  'endDate',
  'min',
  'max',
  'minDays',
  'maxDays',
  'format',
  'strictMode',
  'enabled',
  'showClearButton',
  'floatLabelType',
  'placeholder',
  'presets',
  'firstDayOfWeek',
  'width',
  'change',
  'cleared',
] as const;

export interface SfDateRangePresetLabels {
  week: string;
  month: string;
  quarter: string;
}

/** This week (Monday–Sunday), this month, and this quarter. Labels come from the caller. */
export function sfDateRangePresets(labels: SfDateRangePresetLabels, today = new Date()): PresetsModel[] {
  const day = dateOnly(today);
  const weekStart = startOfWeek(day);
  const monthStart = new Date(day.getFullYear(), day.getMonth(), 1);
  const quarterMonth = Math.floor(day.getMonth() / 3) * 3;
  const quarterStart = new Date(day.getFullYear(), quarterMonth, 1);
  return [
    { label: labels.week, start: weekStart, end: addDays(weekStart, 6) },
    { label: labels.month, start: monthStart, end: new Date(day.getFullYear(), day.getMonth() + 1, 0) },
    { label: labels.quarter, start: quarterStart, end: new Date(quarterStart.getFullYear(), quarterStart.getMonth() + 3, 0) },
  ];
}

@Component({
  selector: 'app-sf-date-range-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DateRangePickerModule],
  template: `
    <ejs-daterangepicker
      [startDate]="resolvedStart()"
      [endDate]="resolvedEnd()"
      [min]="resolvedMin()"
      [max]="resolvedMax()"
      [minDays]="resolvedMinDays()"
      [maxDays]="resolvedMaxDays()"
      [format]="resolvedFormat()"
      [strictMode]="resolvedStrict()"
      [enabled]="resolvedEnabled()"
      [showClearButton]="resolvedClear()"
      [floatLabelType]="resolvedFloat()"
      [placeholder]="resolvedPlaceholder()"
      [presets]="resolvedPresets()"
      [firstDayOfWeek]="resolvedFirstDay()"
      [width]="resolvedWidth()"
      (change)="onChange($event)"
      (cleared)="onCleared($event)"
    />
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
  `,
})
export class SfDateRangePickerComponent {
  readonly start = model<Date | null>(null);
  readonly end = model<Date | null>(null);
  readonly min = input<Date | null>(null);
  readonly max = input<Date | null>(null);
  readonly minDays = input<number | null>(null);
  readonly maxDays = input<number | null>(null);
  readonly format = input('dd/MM/yyyy');
  readonly strictMode = input(false);
  readonly enabled = input(true);
  readonly disabled = input(false);
  readonly showClearButton = input(true);
  readonly floatLabelType = input<FloatLabelType>('Never');
  readonly placeholder = input('');
  readonly presets = input<PresetsModel[] | null>(null);
  readonly presetLabels = input<SfDateRangePresetLabels | null>(null);
  readonly firstDayOfWeek = input(1);
  readonly width = input('100%');
  readonly options = input<Partial<DateRangePickerModel>>({});

  private readonly picker = viewChild(DateRangePickerComponent);

  constructor() {
    watchSfOptions(this.picker, this.options, BOUND);
  }

  protected readonly resolvedStart = computed(() => copyDate(this.boundEdge('start')));
  protected readonly resolvedEnd = computed(() => copyDate(this.boundEdge('end')));
  protected readonly resolvedMin = computed(() => copyDate(sfPick(this.options(), 'min', this.min())) ?? OPEN_MIN);
  protected readonly resolvedMax = computed(() => copyDate(sfPick(this.options(), 'max', this.max())) ?? OPEN_MAX);
  protected readonly resolvedMinDays = computed(() => sfPick(this.options(), 'minDays', this.minDays()));
  protected readonly resolvedMaxDays = computed(() => sfPick(this.options(), 'maxDays', this.maxDays()));
  protected readonly resolvedFormat = computed(() => sfPick(this.options(), 'format', this.format()));
  protected readonly resolvedStrict = computed(() => sfPick(this.options(), 'strictMode', this.strictMode()));
  protected readonly resolvedEnabled = computed(() => {
    if (sfHas(this.options(), 'enabled')) return this.options().enabled !== false;
    return this.disabled() ? false : this.enabled();
  });
  protected readonly resolvedClear = computed(() => sfPick(this.options(), 'showClearButton', this.showClearButton()));
  protected readonly resolvedFloat = computed(() => sfPick(this.options(), 'floatLabelType', this.floatLabelType()));
  protected readonly resolvedPlaceholder = computed(() => sfPick(this.options(), 'placeholder', this.placeholder()));
  protected readonly resolvedFirstDay = computed(() => sfPick(this.options(), 'firstDayOfWeek', this.firstDayOfWeek()));
  protected readonly resolvedWidth = computed(() => sfPick(this.options(), 'width', this.width()));
  protected readonly resolvedPresets = computed(() => {
    if (sfHas(this.options(), 'presets')) return this.options().presets ?? [];
    if (this.presets()) return this.presets() ?? [];
    const labels = this.presetLabels();
    return labels ? sfDateRangePresets(labels) : [];
  });

  private boundEdge(edge: 'start' | 'end'): Date | null {
    if (sfHas(this.options(), 'value')) {
      const value = this.options().value;
      return rangeFromValue(value ?? null)[edge];
    }
    return sfPick(this.options(), edge === 'start' ? 'startDate' : 'endDate', edge === 'start' ? this.start() : this.end());
  }

  protected onChange(event: RangeEventArgs): void {
    this.options().change?.(event);
    this.start.set(event.startDate ?? null);
    this.end.set(event.endDate ?? null);
  }

  protected onCleared(event: ClearedEventArgs): void {
    this.options().cleared?.(event);
    this.start.set(null);
    this.end.set(null);
  }
}

function rangeFromValue(value: Date[] | DateRange | null): { start: Date | null; end: Date | null } {
  if (value == null) return { start: null, end: null };
  if (Array.isArray(value)) return { start: value[0] ?? null, end: value[1] ?? null };
  return { start: value.start ?? null, end: value.end ?? null };
}

function copyDate(value: Date | null | undefined): Date | null {
  return value ? new Date(value) : null;
}

function dateOnly(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function startOfWeek(day: Date): Date {
  const copy = dateOnly(day);
  const weekday = copy.getDay();
  copy.setDate(copy.getDate() + (weekday === 0 ? -6 : 1 - weekday));
  return copy;
}

function addDays(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}
