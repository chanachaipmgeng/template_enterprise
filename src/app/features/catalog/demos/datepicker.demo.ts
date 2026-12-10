import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { SfDatepickerComponent } from '../../../shared/sf/sf-datepicker/sf-datepicker';

@Component({
  selector: 'app-catalog-datepicker-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfDatepickerComponent],
  template: `
    <div class="field">
      <app-sf-datepicker [value]="value()" placeholder="เลือกวันที่" (valueChange)="value.set($event)" />
    </div>
    <p class="fine">ค่า: {{ label() }}</p>
  `,
  styles: `
    .field { max-width: 280px; }
    .fine { margin: 8px 0 0; }
  `,
})
export class DatepickerCatalogDemo {
  protected readonly value = signal<Date | null>(new Date(2026, 11, 11));
  protected readonly label = () => this.value()?.toLocaleDateString('th-TH') ?? 'ยังไม่เลือก';
}
