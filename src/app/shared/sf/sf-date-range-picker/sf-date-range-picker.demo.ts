import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type DateRangePickerModel } from '@syncfusion/ej2-angular-calendars';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOptions } from '../sf-demo';
import { SfDateRangePickerComponent, type SfDateRangePresetLabels } from './sf-date-range-picker';

@Component({
  selector: 'app-sf-date-range-picker-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfDateRangePickerComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants layout="row">
      <app-catalog-variant label="ปกติ">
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
      </app-catalog-variant>
      <app-catalog-variant label="ไม่มีชุดล่วงหน้า">
        <div class="field">
          <app-sf-date-range-picker
            [start]="openStart()"
            [end]="openEnd()"
            [strictMode]="true"
            [minDays]="1"
            floatLabelType="Never"
            placeholder="ระบุช่วงเอง"
            (startChange)="openStart.set($event)"
            (endChange)="openEnd.set($event)"
          />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="รูปแบบยาว">
        <div class="field">
          <app-sf-date-range-picker
            [start]="longStart()"
            [end]="longEnd()"
            format="d MMMM yyyy"
            [presetLabels]="labels"
            placeholder="ช่วงแบบยาว"
            (startChange)="longStart.set($event)"
            (endChange)="longEnd.set($event)"
          />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <div class="field">
          <app-sf-date-range-picker
            [start]="disabledStart"
            [end]="disabledEnd"
            [disabled]="true"
            [showClearButton]="false"
            placeholder="ปิดใช้"
          />
        </div>
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .field { max-width: 320px; }
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfDateRangePickerDemo {
  protected readonly options = sfCatalogOptions<Partial<DateRangePickerModel>>();
  protected readonly labels: SfDateRangePresetLabels = { week: 'สัปดาห์นี้', month: 'เดือนนี้', quarter: 'ไตรมาสนี้' };
  protected readonly start = signal<Date | null>(new Date(2026, 11, 8));
  protected readonly end = signal<Date | null>(new Date(2026, 11, 12));
  protected readonly openStart = signal<Date | null>(new Date(2026, 11, 8));
  protected readonly openEnd = signal<Date | null>(new Date(2026, 11, 12));
  protected readonly longStart = signal<Date | null>(new Date(2026, 11, 8));
  protected readonly longEnd = signal<Date | null>(new Date(2026, 11, 12));
  protected readonly disabledStart = new Date(2026, 11, 8);
  protected readonly disabledEnd = new Date(2026, 11, 12);
  protected readonly label = () => {
    const start = this.start()?.toLocaleDateString('th-TH') ?? '—';
    const end = this.end()?.toLocaleDateString('th-TH') ?? '—';
    return `${start} – ${end}`;
  };
}
