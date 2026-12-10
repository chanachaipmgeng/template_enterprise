import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type CalendarModel } from '@syncfusion/ej2-angular-calendars';
import { sfCatalogOptions } from '../sf-demo';
import { SfCalendarComponent } from './sf-calendar';

@Component({
  selector: 'app-sf-calendar-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfCalendarComponent],
  template: `
    <app-sf-calendar
      [value]="value()"
      [min]="min"
      [max]="max"
      [weekNumber]="true"
      [disableDay]="disableWeekend"
      [options]="options()"
      motion="none"
      (valueChange)="value.set($event)"
    />
    <p class="fine">วันที่เลือก: {{ label() }}</p>
  `,
  styles: `
    :host { display: block; }
    .fine { margin: 8px 0 0; }
  `,
})
export class SfCalendarDemo {
  protected readonly options = sfCatalogOptions<Partial<CalendarModel>>();
  protected readonly value = signal<Date | null>(new Date(2026, 11, 11));
  protected readonly min = new Date(2026, 11, 1);
  protected readonly max = new Date(2026, 11, 31);
  protected readonly disableWeekend = (date: Date): boolean => date.getDay() === 0 || date.getDay() === 6;
  protected readonly label = () => this.value()?.toLocaleDateString('th-TH') ?? 'ยังไม่เลือก';
}
