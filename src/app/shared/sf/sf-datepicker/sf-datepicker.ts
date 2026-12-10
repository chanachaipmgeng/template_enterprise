import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { DatePickerModule } from '@syncfusion/ej2-angular-calendars';

@Component({
  selector: 'app-sf-datepicker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePickerModule],
  template: `
    <ejs-datepicker
      [value]="value()"
      [placeholder]="placeholder()"
      format="dd/MM/yyyy"
      (change)="onChange($event)"
    />
  `,
})
export class SfDatepickerComponent {
  readonly value = input<Date | null>(null);
  readonly placeholder = input('เลือกวันที่');
  readonly valueChange = output<Date | null>();

  protected onChange(event: { value?: Date | null }): void {
    this.valueChange.emit(event.value ?? null);
  }
}
