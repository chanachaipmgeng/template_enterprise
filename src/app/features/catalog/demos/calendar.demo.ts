import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { SfCalendarComponent } from '../../../shared/sf/sf-calendar/sf-calendar';

@Component({
  selector: 'app-catalog-calendar-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfCalendarComponent],
  template: `
    <app-sf-calendar [value]="value()" motion="none" (valueChange)="value.set($event)" />
    <p class="fine">วันที่เลือก: {{ label() }}</p>
  `,
  styles: `
    :host { display: block; }
    .fine { margin: 8px 0 0; }
  `,
})
export class CalendarCatalogDemo {
  protected readonly value = signal<Date | null>(new Date(2026, 11, 11));
  protected readonly label = () => this.value()?.toLocaleDateString('th-TH') ?? 'ยังไม่เลือก';
}
