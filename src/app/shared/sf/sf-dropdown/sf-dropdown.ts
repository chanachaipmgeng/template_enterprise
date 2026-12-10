import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { DropDownListModule } from '@syncfusion/ej2-angular-dropdowns';

@Component({
  selector: 'app-sf-dropdown',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DropDownListModule],
  template: `
    <ejs-dropdownlist
      [dataSource]="data()"
      [fields]="fields"
      [value]="value()"
      [placeholder]="placeholder()"
      (change)="onChange($event)"
    />
  `,
})
export class SfDropdownComponent {
  readonly data = input<readonly { id: string; text: string }[]>([]);
  readonly value = input<string | null>(null);
  readonly placeholder = input('เลือก');
  readonly valueChange = output<string>();
  protected readonly fields = { text: 'text', value: 'id' };

  protected onChange(event: { value?: string | number | null }): void {
    if (event.value != null) {
      this.valueChange.emit(String(event.value));
    }
  }
}
