import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TextBoxModule } from '@syncfusion/ej2-angular-inputs';

@Component({
  selector: 'app-sf-textbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TextBoxModule],
  template: `
    <ejs-textbox
      [value]="value()"
      [placeholder]="placeholder()"
      (input)="onInput($event)"
    />
  `,
})
export class SfTextboxComponent {
  readonly value = input('');
  readonly placeholder = input('');
  readonly valueChange = output<string>();

  protected onInput(event: { value?: string }): void {
    this.valueChange.emit(event.value ?? '');
  }
}
