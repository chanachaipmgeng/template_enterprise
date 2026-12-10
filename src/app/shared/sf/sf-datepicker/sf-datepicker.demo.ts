import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type DatePickerModel } from '@syncfusion/ej2-angular-calendars';
import { sfCatalogOptions } from '../sf-demo';
import { SfDatepickerComponent } from './sf-datepicker';

@Component({
  selector: 'app-sf-datepicker-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfDatepickerComponent],
  template: `
    <div class="field">
      <app-sf-datepicker
        [value]="value()"
        placeholder="เลือกวันที่"
        [min]="min"
        [max]="max"
        [showClearButton]="true"
        [showTodayButton]="true"
        floatLabelType="Auto"
        [options]="options()"
        (valueChange)="value.set($event)"
      />
    </div>
    <p class="fine">ค่า: {{ label() }}</p>
  `,
  styles: `
    .field { max-width: 280px; }
    .fine { margin: 8px 0 0; }
  `,
})
export class SfDatepickerDemo {
  protected readonly options = sfCatalogOptions<Partial<DatePickerModel>>();
  protected readonly value = signal<Date | null>(new Date(2026, 11, 11));
  protected readonly min = new Date(2026, 11, 1);
  protected readonly max = new Date(2026, 11, 31);
  protected readonly label = () => this.value()?.toLocaleDateString('th-TH') ?? 'ยังไม่เลือก';
}
