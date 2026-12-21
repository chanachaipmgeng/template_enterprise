import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type CalendarModel } from '@syncfusion/ej2-angular-calendars';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOptions } from '../sf-demo';
import { SF_CALENDAR_ISLAMIC_PROVIDERS, SfCalendarComponent } from './sf-calendar';

@Component({
  selector: 'app-sf-calendar-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfCalendarComponent, CatalogVariants, CatalogVariant],
  providers: [...SF_CALENDAR_ISLAMIC_PROVIDERS],
  template: `
    <app-catalog-variants layout="row">
      <app-catalog-variant label="ปกติ">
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
      </app-catalog-variant>
      <app-catalog-variant label="เลือกหลายวัน">
        <app-sf-calendar
          [values]="multi()"
          [min]="min"
          [max]="max"
          [isMultiSelection]="true"
          [weekNumber]="true"
          (valuesChange)="multi.set($event)"
        />
        <p class="fine">เลือก {{ multi().length }} วัน</p>
      </app-catalog-variant>
      <app-catalog-variant label="มุมมองปี">
        <app-sf-calendar
          [value]="yearValue()"
          start="Year"
          depth="Month"
          (valueChange)="yearValue.set($event)"
        />
      </app-catalog-variant>
      <app-catalog-variant label="ปฏิทินอิสลาม">
        <app-sf-calendar
          [value]="hijri()"
          calendarMode="Islamic"
          [firstDayOfWeek]="6"
          (valueChange)="hijri.set($event)"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    :host { display: block; }
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfCalendarDemo {
  protected readonly options = sfCatalogOptions<Partial<CalendarModel>>();
  protected readonly value = signal<Date | null>(new Date(2026, 11, 11));
  protected readonly multi = signal<Date[]>([new Date(2026, 11, 11), new Date(2026, 11, 12)]);
  protected readonly yearValue = signal<Date | null>(new Date(2026, 11, 11));
  protected readonly hijri = signal<Date | null>(new Date(2026, 11, 11));
  protected readonly min = new Date(2026, 11, 1);
  protected readonly max = new Date(2026, 11, 31);
  protected readonly disableWeekend = (date: Date): boolean => date.getDay() === 0 || date.getDay() === 6;
  protected readonly label = () => this.value()?.toLocaleDateString('th-TH') ?? 'ยังไม่เลือก';
}
