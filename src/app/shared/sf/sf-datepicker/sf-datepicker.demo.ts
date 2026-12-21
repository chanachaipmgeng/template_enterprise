import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type DatePickerModel } from '@syncfusion/ej2-angular-calendars';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOptions } from '../sf-demo';
import { SF_DATEPICKER_MASK_PROVIDERS, SfDatepickerComponent } from './sf-datepicker';

@Component({
  selector: 'app-sf-datepicker-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfDatepickerComponent, CatalogVariants, CatalogVariant],
  providers: [...SF_DATEPICKER_MASK_PROVIDERS],
  template: `
    <app-catalog-variants layout="row">
      <app-catalog-variant label="ปกติ">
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
      </app-catalog-variant>
      <app-catalog-variant label="มาสก์ · โหมดเข้มงวด">
        <div class="field">
          <app-sf-datepicker
            [value]="masked()"
            placeholder="วัน/เดือน/ปี"
            [enableMask]="true"
            [strictMode]="true"
            floatLabelType="Auto"
            (valueChange)="masked.set($event)"
          />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="รูปแบบยาว">
        <div class="field">
          <app-sf-datepicker
            [value]="longValue()"
            format="d MMMM yyyy"
            placeholder="วันที่แบบยาว"
            [showTodayButton]="false"
            [showClearButton]="true"
            (valueChange)="longValue.set($event)"
          />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <div class="field">
          <app-sf-datepicker [value]="disabledDate" [disabled]="true" [showClearButton]="false" placeholder="ปิดใช้" />
        </div>
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .field { max-width: 280px; }
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfDatepickerDemo {
  protected readonly options = sfCatalogOptions<Partial<DatePickerModel>>();
  protected readonly value = signal<Date | null>(new Date(2026, 11, 11));
  protected readonly masked = signal<Date | null>(null);
  protected readonly longValue = signal<Date | null>(new Date(2026, 11, 11));
  protected readonly disabledDate = new Date(2026, 11, 11);
  protected readonly min = new Date(2026, 11, 1);
  protected readonly max = new Date(2026, 11, 31);
  protected readonly label = () => this.value()?.toLocaleDateString('th-TH') ?? 'ยังไม่เลือก';
}
