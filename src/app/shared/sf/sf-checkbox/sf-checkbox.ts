import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CheckBoxModule } from '@syncfusion/ej2-angular-buttons';

export interface SfCheckboxOptions {
  labelPosition?: 'Before' | 'After';
  indeterminate?: boolean;
  cssClass?: string;
}

@Component({
  selector: 'app-sf-checkbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CheckBoxModule],
  template: `
    <ejs-checkbox
      [label]="label()"
      [checked]="checked()"
      [disabled]="disabled()"
      [indeterminate]="options().indeterminate ?? false"
      [labelPosition]="options().labelPosition ?? 'After'"
      [cssClass]="options().cssClass ?? cssClass()"
      (change)="onChange($event)"
    />
  `,
})
export class SfCheckboxComponent {
  readonly label = input('');
  readonly checked = input(false);
  readonly disabled = input(false);
  readonly cssClass = input('');
  readonly options = input<SfCheckboxOptions>({});
  readonly checkedChange = output<boolean>();

  protected onChange(event: { checked?: boolean }): void {
    this.checkedChange.emit(Boolean(event.checked));
  }
}
