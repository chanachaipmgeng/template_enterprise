import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { CalendarModel, RenderDayCellEventArgs } from '@syncfusion/ej2-angular-calendars';
import { SfCalendarComponent } from '../../sf/sf-calendar/sf-calendar';
import { dayKey, startOfDay } from './calendar-model';

/**
 * Month grid for the calendar blocks. Days listed in `marked` (keys from `eventDays`) get a dot.
 * The grid is rebuilt when the marked set changes, because Syncfusion reads day cells only while drawing.
 */
@Component({
  selector: 'app-calendar-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfCalendarComponent],
  template: `
    <div class="cp">
      @for (key of [markKey()]; track key) {
        <app-sf-calendar
          [value]="value()"
          [options]="options()"
          [showTodayButton]="showToday()"
          motion="none"
          (valueChange)="pick($event)"
        />
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .cp { min-width: 0; }
  `,
})
export class CalendarPanelComponent {
  /** Selected day. */
  readonly value = model<Date | null>(null);
  /** Day keys (`dayKey`) that have items. */
  readonly marked = input<ReadonlySet<string>>(new Set());
  readonly showToday = input(false);

  protected readonly markKey = computed(() => [...this.marked()].sort().join(','));

  protected readonly options = computed<Partial<CalendarModel>>(() => {
    const marked = this.marked();
    return {
      renderDayCell: (args: RenderDayCellEventArgs) => {
        if (args.date && marked.has(dayKey(args.date))) args.element?.classList.add('cal-has-event');
      },
    };
  });

  protected pick(next: Date | null): void {
    if (next) this.value.set(startOfDay(next));
  }
}
