import { ChangeDetectionStrategy, Component, computed, input, output, viewChild } from '@angular/core';
import type { FloatLabelType } from '@syncfusion/ej2-inputs';
import {
  ChangedEventArgs,
  ClearedEventArgs,
  DatePickerComponent,
  DatePickerModel,
  DatePickerModule,
  IslamicService,
  MaskedDateTimeService,
} from '@syncfusion/ej2-angular-calendars';
import { copyDate } from '../sf-model';
import { sfOption, watchSfOptions } from '../sf-options';

const OPEN_MIN = new Date(1900, 0, 1);
const OPEN_MAX = new Date(2099, 11, 31);

const BOUND = [
  'value',
  'min',
  'max',
  'format',
  'strictMode',
  'enabled',
  'showClearButton',
  'showTodayButton',
  'floatLabelType',
  'enableMask',
  'placeholder',
  'width',
  'change',
  'cleared',
] as const;

/** Masked date input. Add this on the host that sets `enableMask`. */
export const SF_DATEPICKER_MASK_PROVIDERS = [MaskedDateTimeService];

/** Islamic calendar mode for the date popup. */
export const SF_DATEPICKER_ISLAMIC_PROVIDERS = [IslamicService];

@Component({
  selector: 'app-sf-datepicker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePickerModule],
  template: `
    <ejs-datepicker
      [value]="resolvedValue()"
      [min]="resolvedMin()"
      [max]="resolvedMax()"
      [format]="resolvedFormat()"
      [strictMode]="resolvedStrict()"
      [enabled]="resolvedEnabled()"
      [showClearButton]="resolvedClear()"
      [showTodayButton]="resolvedToday()"
      [floatLabelType]="resolvedFloat()"
      [enableMask]="resolvedMask()"
      [placeholder]="resolvedPlaceholder()"
      [width]="resolvedWidth()"
      (change)="onChange($event)"
      (cleared)="onCleared($event)"
    />
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
  `,
})
export class SfDatepickerComponent {
  readonly value = input<Date | null>(null);
  readonly placeholder = input('เลือกวันที่');
  readonly format = input('dd/MM/yyyy');
  readonly min = input<Date | null>(null);
  readonly max = input<Date | null>(null);
  readonly strictMode = input(false);
  readonly enabled = input(true);
  readonly disabled = input(false);
  readonly showClearButton = input(true);
  readonly showTodayButton = input(true);
  readonly floatLabelType = input<FloatLabelType>('Never');
  readonly enableMask = input(false);
  readonly width = input('100%');
  readonly options = input<Partial<DatePickerModel>>({});
  readonly valueChange = output<Date | null>();

  private readonly picker = viewChild(DatePickerComponent);

  constructor() {
    watchSfOptions(this.picker, this.options, BOUND);
  }

  protected readonly resolvedValue = computed(() => copyDate(sfOption(this.options(), 'value', this.value())));
  protected readonly resolvedMin = computed(() => copyDate(sfOption(this.options(), 'min', this.min())) ?? OPEN_MIN);
  protected readonly resolvedMax = computed(() => copyDate(sfOption(this.options(), 'max', this.max())) ?? OPEN_MAX);
  protected readonly resolvedFormat = computed(() => sfOption(this.options(), 'format', this.format()));
  protected readonly resolvedStrict = computed(() => sfOption(this.options(), 'strictMode', this.strictMode()));
  protected readonly resolvedEnabled = computed(() => {
    if (Object.prototype.hasOwnProperty.call(this.options(), 'enabled') && this.options().enabled !== undefined) {
      return this.options().enabled !== false;
    }
    return this.disabled() ? false : this.enabled();
  });
  protected readonly resolvedClear = computed(() => sfOption(this.options(), 'showClearButton', this.showClearButton()));
  protected readonly resolvedToday = computed(() => sfOption(this.options(), 'showTodayButton', this.showTodayButton()));
  protected readonly resolvedFloat = computed(() => sfOption(this.options(), 'floatLabelType', this.floatLabelType()));
  protected readonly resolvedMask = computed(() => sfOption(this.options(), 'enableMask', this.enableMask()));
  protected readonly resolvedPlaceholder = computed(() => sfOption(this.options(), 'placeholder', this.placeholder()));
  protected readonly resolvedWidth = computed(() => sfOption(this.options(), 'width', this.width()));

  protected onChange(event: ChangedEventArgs): void {
    this.options().change?.(event);
    this.valueChange.emit(event.value ?? null);
  }

  protected onCleared(event: ClearedEventArgs): void {
    this.options().cleared?.(event);
    this.valueChange.emit(null);
  }
}
