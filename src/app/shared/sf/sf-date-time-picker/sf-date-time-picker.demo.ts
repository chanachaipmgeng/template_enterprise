import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type DateTimePickerModel } from '@syncfusion/ej2-angular-calendars';
import { sfCatalogOptions } from '../sf-demo';
import { SfDateTimePickerComponent } from './sf-date-time-picker';

@Component({
  selector: 'app-sf-date-time-picker-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfDateTimePickerComponent],
  template: `
    <div class="field">
      <app-sf-date-time-picker
        [value]="value()"
        [step]="30"
        [min]="min"
        [max]="max"
        placeholder="วันและเวลา"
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
export class SfDateTimePickerDemo {
  protected readonly options = sfCatalogOptions<Partial<DateTimePickerModel>>();
  protected readonly value = signal<Date | null>(new Date(2026, 11, 11, 9, 30));
  protected readonly min = new Date(2026, 11, 1, 8, 0);
  protected readonly max = new Date(2026, 11, 31, 18, 0);
  protected readonly label = () => this.value()?.toLocaleString('th-TH', { hour12: false }) ?? 'ยังไม่เลือก';
}
