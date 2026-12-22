import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Field grid of a modal. One column, or two columns once the modal is wider than 520px (a phone folds back to one).
 * Children rise in one after another through `ui-modal-stack`; add `ui-modal-full` to a child that spans both columns.
 */
@Component({
  selector: 'app-modal-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mf ui-modal-stack" [attr.data-cols]="columns()" [attr.role]="label() ? 'group' : null" [attr.aria-label]="label() || null">
      <ng-content />
    </div>
  `,
  styles: `
    :host { display: block; container-type: inline-size; min-width: 0; }
    @container (min-width: 520px) {
      .mf[data-cols='2'] { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
  `,
})
export class ModalFormComponent {
  readonly columns = input<1 | 2>(1);
  readonly label = input('');
}
