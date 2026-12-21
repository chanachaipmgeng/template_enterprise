import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type TimePickerModel } from '@syncfusion/ej2-angular-calendars';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOptions } from '../sf-demo';
import { SfTimePickerComponent } from './sf-time-picker';

@Component({
  selector: 'app-sf-time-picker-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfTimePickerComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants layout="row">
      <app-catalog-variant label="ปกติ">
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
      </app-catalog-variant>
      <app-catalog-variant label="ขั้น 15 นาที">
        <div class="field">
          <app-sf-time-picker
            [value]="quarter()"
            [step]="15"
            [min]="min"
            [max]="max"
            format="HH:mm"
            [scrollTo]="quarterScroll"
            placeholder="เวลา"
            (valueChange)="quarter.set($event)"
          />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="12 ชั่วโมง">
        <div class="field">
          <app-sf-time-picker
            [value]="twelve()"
            [step]="30"
            format="hh:mm a"
            placeholder="เวลา"
            (valueChange)="twelve.set($event)"
          />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <div class="field">
          <app-sf-time-picker [value]="disabledAt" [disabled]="true" format="HH:mm" placeholder="ปิดใช้" />
        </div>
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .field { max-width: 280px; }
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfTimePickerDemo {
  protected readonly options = sfCatalogOptions<Partial<TimePickerModel>>();
  protected readonly value = signal<Date | null>(new Date(2026, 11, 11, 9, 30));
  protected readonly quarter = signal<Date | null>(new Date(2026, 11, 11, 9, 15));
  protected readonly twelve = signal<Date | null>(new Date(2026, 11, 11, 14, 30));
  protected readonly disabledAt = new Date(2026, 11, 11, 9, 30);
  protected readonly min = new Date(2026, 11, 11, 8, 0);
  protected readonly max = new Date(2026, 11, 11, 18, 0);
  protected readonly scrollTo = new Date(2026, 11, 11, 9, 0);
  protected readonly quarterScroll = new Date(2026, 11, 11, 8, 0);
  protected readonly label = () =>
    this.value()?.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', hour12: false }) ?? 'ยังไม่เลือก';
}
