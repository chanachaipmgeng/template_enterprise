import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-form-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="field">
      @if (label()) {
        <span class="field__label">{{ label() }}</span>
      }
      <ng-content />
      @if (hint()) {
        <span class="fine">{{ hint() }}</span>
      }
    </label>
  `,
  styles: `
    .field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
    .field__label { font-size: 13px; font-weight: 600; color: var(--ink); }
  `,
})
export class FormFieldComponent {
  readonly label = input('');
  readonly hint = input('');
}
