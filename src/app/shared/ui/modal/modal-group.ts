import { ChangeDetectionStrategy, Component, input } from '@angular/core';

let nextRowId = 1;

/** A titled block of rows inside a modal, with a rule above it. The first group has no rule. */
@Component({
  selector: 'app-modal-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="mg" [attr.aria-label]="title()">
      <header class="mg-head">
        <h3 class="mg-title">{{ title() }}</h3>
        @if (description()) {
          <p class="mg-desc">{{ description() }}</p>
        }
      </header>
      <div class="mg-rows"><ng-content /></div>
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    :host(:not(:first-child)) .mg { margin-top: var(--space-4); padding-top: var(--space-4); border-top: 1px solid var(--line); }
    .mg-head { display: grid; gap: var(--space-0-5); margin-bottom: var(--space-3); }
    .mg-title { margin: 0; font-size: var(--text-md); font-weight: 700; }
    .mg-desc { margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .mg-rows { display: grid; gap: var(--space-3-5); }
  `,
})
export class ModalGroupComponent {
  readonly title = input.required<string>();
  readonly description = input('');
}

/**
 * One row of a group: the label and hint on the start side, the control on the end side. Below 520px the
 * label sits above the control. The control keeps its own accessible name through the row's label.
 */
@Component({
  selector: 'app-modal-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mr" role="group" [attr.aria-labelledby]="labelId">
      <div class="mr-label">
        <span class="mr-name" [id]="labelId">
          {{ label() }}
          @if (required()) {
            <span class="mr-req" aria-hidden="true">*</span>
          }
        </span>
        @if (hint()) {
          <span class="mr-hint">{{ hint() }}</span>
        }
      </div>
      <div class="mr-control" [class.is-invalid]="!!error()">
        <ng-content />
        @if (error()) {
          <span class="mr-error ui-pop" role="alert">{{ error() }}</span>
        }
      </div>
    </div>
  `,
  styles: `
    :host { display: block; container-type: inline-size; min-width: 0; }
    .mr { display: grid; gap: var(--space-1-5); }
    .mr-label { display: grid; gap: var(--space-0-5); align-content: start; }
    .mr-name { font-size: var(--text-sm); font-weight: 600; }
    .mr-req { color: var(--bad); margin-inline-start: var(--space-0-5); }
    .mr-hint { color: var(--muted); font-size: var(--text-xs); }
    .mr-control { display: grid; gap: var(--space-1-5); min-width: 0; }
    .mr-error { color: var(--bad); font-size: var(--text-sm); }
    @container (min-width: 520px) {
      .mr { grid-template-columns: minmax(130px, 200px) minmax(0, 1fr); gap: var(--space-4); align-items: start; }
      .mr-label { padding-top: var(--space-2); }
    }
  `,
})
export class ModalRowComponent {
  readonly label = input.required<string>();
  readonly hint = input('');
  readonly error = input('');
  readonly required = input(false);
  protected readonly labelId = `mr-${nextRowId++}`;
}
