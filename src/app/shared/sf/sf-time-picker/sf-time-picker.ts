import { ChangeDetectionStrategy, Component, computed, effect, input, output, viewChild } from '@angular/core';
import {
  ChangeEventArgs,
  ClearedEventArgs,
  MaskedDateTimeService,
  TimePickerComponent,
  TimePickerModel,
  TimePickerModule,
} from '@syncfusion/ej2-angular-calendars';
import { sfPick, watchSfOptions } from '../sf-pass';

const BOUND = [
  'value',
  'step',
  'min',
  'max',
  'format',
  'scrollTo',
  'enabled',
  'placeholder',
  'width',
  'change',
  'cleared',
] as const;

/** Masked time input. Same calendars mask provider as the date picker. */
export const SF_TIMEPICKER_MASK_PROVIDERS = [MaskedDateTimeService];

@Component({
  selector: 'app-sf-time-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TimePickerModule],
  template: `
    <ejs-timepicker
      [value]="resolvedValue()"
      [step]="resolvedStep()"
      [format]="resolvedFormat()"
      [enabled]="resolvedEnabled()"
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
export class SfTimePickerComponent {
  readonly value = input<Date | null>(null);
  readonly step = input(30);
  readonly min = input<Date | null>(null);
  readonly max = input<Date | null>(null);
  /** 24-hour clock. Override with `hh:mm a` for a 12-hour list. */
  readonly format = input('HH:mm');
  readonly scrollTo = input<Date | null>(null);
  readonly enabled = input(true);
  readonly disabled = input(false);
  readonly placeholder = input('');
  readonly width = input('100%');
  readonly options = input<Partial<TimePickerModel>>({});
  readonly valueChange = output<Date | null>();

  private readonly picker = viewChild(TimePickerComponent);

  constructor() {
    watchSfOptions(this.picker, this.options, BOUND);
    effect(() => {
      const picker = this.picker();
      if (!picker) return;
      const patch: Partial<TimePickerModel> = {};
      const min = copyDate(sfPick(this.options(), 'min', this.min()));
      const max = copyDate(sfPick(this.options(), 'max', this.max()));
      const scrollTo = copyDate(sfPick(this.options(), 'scrollTo', this.scrollTo()));
      if (min) patch.min = min;
      if (max) patch.max = max;
      if (scrollTo) patch.scrollTo = scrollTo;
      if (Object.keys(patch).length) picker.setProperties(patch, true);
    });
  }

  protected readonly resolvedValue = computed(() => copyDate(sfPick(this.options(), 'value', this.value())));
  protected readonly resolvedStep = computed(() => sfPick(this.options(), 'step', this.step()));
  protected readonly resolvedFormat = computed(() => sfPick(this.options(), 'format', this.format()));
  protected readonly resolvedEnabled = computed(() => {
    if (Object.prototype.hasOwnProperty.call(this.options(), 'enabled') && this.options().enabled !== undefined) {
      return this.options().enabled !== false;
    }
    return this.disabled() ? false : this.enabled();
  });
  protected readonly resolvedPlaceholder = computed(() => sfPick(this.options(), 'placeholder', this.placeholder()));
  protected readonly resolvedWidth = computed(() => sfPick(this.options(), 'width', this.width()));

  protected onChange(event: ChangeEventArgs): void {
    this.options().change?.(event);
    this.valueChange.emit(event.value ?? null);
  }

  protected onCleared(event: ClearedEventArgs): void {
    this.options().cleared?.(event);
    this.valueChange.emit(null);
  }
}

function copyDate(value: Date | null | undefined): Date | null {
  return value ? new Date(value) : null;
}
