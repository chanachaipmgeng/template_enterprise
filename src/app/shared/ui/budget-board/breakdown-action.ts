import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ListGlyphComponent } from '../list/list-glyph';

/**
 * The main button of the breakdown panel: a wide, light button with the label on the left and an arrow on the right.
 * Put it in the `[panelAction]` slot of `app-breakdown-panel` (or `[boardAction]` of `app-budget-board`).
 * It only reports `pressed`; the page decides what happens. `disabled` dims it and stops the press.
 */
@Component({
  selector: 'app-breakdown-action',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent],
  template: `
    <button type="button" class="ba ui-btn-reset ui-motion ui-lift ui-press ui-focus" [disabled]="disabled()" (click)="pressed.emit()">
      <span class="ba-label">{{ label() }}</span>
      <span class="ba-arrow ui-motion" aria-hidden="true"><app-list-glyph name="arrow" /></span>
    </button>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .ba {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
      width: 100%;
      min-height: 52px;
      padding: 0 var(--space-5);
      border-radius: var(--radius-nested);
      background: color-mix(in srgb, color-mix(in srgb, var(--amber) 55%, var(--good)) 68%, var(--on-ink));
      color: var(--surface-ink);
      font-size: var(--text-lg);
      font-weight: 700;
      cursor: pointer;
    }
    .ba:hover { box-shadow: none; }
    .ba:focus-visible { outline-color: var(--on-ink); }
    .ba-label { min-width: 0; text-align: start; overflow-wrap: anywhere; }
    .ba-arrow { display: inline-flex; font-size: var(--text-xl); }
    .ba:hover:not(:disabled) .ba-arrow { transform: translateX(var(--space-1)); }
    .ba:disabled { opacity: 0.5; cursor: not-allowed; }
    .ba:disabled:hover { transform: none; }
  `,
})
export class BreakdownActionComponent {
  readonly label = input.required<string>();
  readonly disabled = input(false);
  readonly pressed = output<void>();
}
