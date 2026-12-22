import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/**
 * Row checkbox. A native input, so the keyboard and screen readers work without extra code.
 * `label` is required: a row checkbox has no visible text of its own.
 */
@Component({
  selector: 'app-list-check',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <input
      type="checkbox"
      class="lc ui-motion"
      [checked]="checked()"
      [disabled]="disabled()"
      [attr.aria-label]="label()"
      (change)="checkedChange.emit($any($event.target).checked)"
    />
  `,
  styles: `
    :host { display: inline-flex; flex: none; }
    .lc {
      width: 18px;
      height: 18px;
      margin: 0;
      accent-color: var(--primary);
      cursor: pointer;
    }
    .lc:disabled { cursor: not-allowed; opacity: 0.5; }
    .lc:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; border-radius: var(--radius-sm); }
  `,
})
export class ListCheckComponent {
  readonly checked = input(false);
  readonly disabled = input(false);
  readonly label = input.required<string>();
  readonly checkedChange = output<boolean>();
}
