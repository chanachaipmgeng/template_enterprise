import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type TimePickerModel } from '@syncfusion/ej2-angular-calendars';
import { sfCatalogOptions } from '../sf-demo';
import { SfTimePickerComponent } from './sf-time-picker';

@Component({
  selector: 'app-sf-time-picker-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfTimePickerComponent],
  template: `
    <div class="field">
      <app-sf-time-picker
        [value]="value()"
        [step]="30"
        [min]="min"
        [max]="max"
        format="HH:mm"
        [scrollTo]="scrollTo"
        placeholder="เวลา"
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
export class SfTimePickerDemo {
  protected readonly options = sfCatalogOptions<Partial<TimePickerModel>>();
  protected readonly value = signal<Date | null>(new Date(2026, 11, 11, 9, 30));
  protected readonly min = new Date(2026, 11, 11, 8, 0);
  protected readonly max = new Date(2026, 11, 11, 18, 0);
  protected readonly scrollTo = new Date(2026, 11, 11, 9, 0);
  protected readonly label = () =>
    this.value()?.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', hour12: false }) ?? 'ยังไม่เลือก';
}
