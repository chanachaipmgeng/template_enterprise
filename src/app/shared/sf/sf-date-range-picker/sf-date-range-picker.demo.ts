import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type DateRangePickerModel } from '@syncfusion/ej2-angular-calendars';
import { sfCatalogOptions } from '../sf-demo';
import { SfDateRangePickerComponent, type SfDateRangePresetLabels } from './sf-date-range-picker';

@Component({
  selector: 'app-sf-date-range-picker-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfDateRangePickerComponent],
  template: `
    <div class="field">
      <app-sf-date-range-picker
        [start]="start()"
        [end]="end()"
        [presetLabels]="labels"
        [minDays]="1"
        [maxDays]="31"
        floatLabelType="Auto"
        placeholder="ช่วงวันที่"
        [options]="options()"
        (startChange)="start.set($event)"
        (endChange)="end.set($event)"
      />
    </div>
    <p class="fine">ช่วง: {{ label() }}</p>
  `,
  styles: `
    .field { max-width: 320px; }
    .fine { margin: 8px 0 0; }
  `,
})
export class SfDateRangePickerDemo {
  protected readonly options = sfCatalogOptions<Partial<DateRangePickerModel>>();
  protected readonly labels: SfDateRangePresetLabels = { week: 'สัปดาห์นี้', month: 'เดือนนี้', quarter: 'ไตรมาสนี้' };
  protected readonly start = signal<Date | null>(new Date(2026, 11, 8));
  protected readonly end = signal<Date | null>(new Date(2026, 11, 12));
  protected readonly label = () => {
    const start = this.start()?.toLocaleDateString('th-TH') ?? '—';
    const end = this.end()?.toLocaleDateString('th-TH') ?? '—';
    return `${start} – ${end}`;
  };
}
