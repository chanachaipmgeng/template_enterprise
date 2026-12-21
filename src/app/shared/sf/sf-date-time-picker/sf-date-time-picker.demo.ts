import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type DateTimePickerModel } from '@syncfusion/ej2-angular-calendars';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOptions } from '../sf-demo';
import { SF_DATETIMEPICKER_MASK_PROVIDERS, SfDateTimePickerComponent } from './sf-date-time-picker';

@Component({
  selector: 'app-sf-date-time-picker-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfDateTimePickerComponent, CatalogVariants, CatalogVariant],
  providers: [...SF_DATETIMEPICKER_MASK_PROVIDERS],
  template: `
    <app-catalog-variants layout="row">
      <app-catalog-variant label="ปกติ">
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
      </app-catalog-variant>
      <app-catalog-variant label="12 ชั่วโมง">
        <div class="field">
          <app-sf-date-time-picker
            [value]="twelve()"
            [step]="60"
            format="dd/MM/yyyy hh:mm a"
            placeholder="วันและเวลา"
            floatLabelType="Auto"
            (valueChange)="twelve.set($event)"
          />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="มาสก์ · ขั้น 15 นาที">
        <div class="field">
          <app-sf-date-time-picker
            [value]="masked()"
            [step]="15"
            [enableMask]="true"
            [strictMode]="true"
            placeholder="วันและเวลา"
            floatLabelType="Auto"
            (valueChange)="masked.set($event)"
          />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <div class="field">
          <app-sf-date-time-picker
            [value]="disabledAt"
            [disabled]="true"
            [showClearButton]="false"
            placeholder="ปิดใช้"
          />
        </div>
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .field { max-width: 280px; }
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfDateTimePickerDemo {
  protected readonly options = sfCatalogOptions<Partial<DateTimePickerModel>>();
  protected readonly value = signal<Date | null>(new Date(2026, 11, 11, 9, 30));
  protected readonly twelve = signal<Date | null>(new Date(2026, 11, 11, 14, 0));
  protected readonly masked = signal<Date | null>(new Date(2026, 11, 11, 9, 15));
  protected readonly disabledAt = new Date(2026, 11, 11, 9, 30);
  protected readonly min = new Date(2026, 11, 1, 8, 0);
  protected readonly max = new Date(2026, 11, 31, 18, 0);
  protected readonly label = () => this.value()?.toLocaleString('th-TH', { hour12: false }) ?? 'ยังไม่เลือก';
}
