import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

let nextFieldId = 1;

@Component({
  selector: 'app-form-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="field" [class.is-invalid]="!!error()">
      @if (label()) {
        <label class="field__label" [attr.for]="resolvedId()">
          {{ label() }}
          @if (required()) {
            <span class="field__req" aria-hidden="true">*</span>
            <span class="visually-hidden">จำเป็น</span>
          }
        </label>
      }
      <div
        class="field__control"
        [attr.aria-invalid]="error() ? 'true' : null"
        [attr.aria-describedby]="describedBy()"
      >
        <ng-content />
      </div>
      @if (error()) {
        <span class="field__error ui-pop" [id]="errorId()" role="alert">{{ error() }}</span>
      } @else if (hint()) {
        <span class="fine ui-pop" [id]="hintId()">{{ hint() }}</span>
      }
    </div>
  `,
  styles: `
    .field { display: flex; flex-direction: column; gap: var(--space-1-5); min-width: 0; }
    .field__label { font-size: var(--text-sm); font-weight: 600; color: var(--ink); }
    .field__req { color: var(--bad, var(--bad)); margin-left: var(--space-0-5); }
    .field__error { font-size: var(--text-sm); color: var(--bad, var(--bad)); }
    .field__control {
      border-radius: var(--radius-sm, 10px);
      transition: outline-color var(--ui-dur) var(--ui-ease);
      outline: 2px solid transparent;
      outline-offset: 2px;
    }
    .field.is-invalid .field__control {
      outline: 2px solid color-mix(in srgb, var(--bad, var(--bad)) 55%, transparent);
      outline-offset: 2px;
      border-radius: var(--radius-sm, 10px);
    }
    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
    }
  `,
})
export class FormFieldComponent {
  readonly label = input('');
  readonly hint = input('');
  readonly error = input('');
  readonly required = input(false);
  readonly controlId = input('');

  private readonly autoId = `field-${nextFieldId++}`;

  protected readonly resolvedId = computed(() => this.controlId() || this.autoId);
  protected readonly hintId = computed(() => `${this.resolvedId()}-hint`);
  protected readonly errorId = computed(() => `${this.resolvedId()}-error`);
  protected readonly describedBy = computed(() => {
    if (this.error()) return this.errorId();
    if (this.hint()) return this.hintId();
    return null;
  });
}
