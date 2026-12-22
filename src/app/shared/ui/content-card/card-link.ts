import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ListGlyphComponent } from '../list/list-glyph';

/** A text button with an arrow, for "View more". Bind `(click)` on the element. The arrow slides on hover and focus. */
@Component({
  selector: 'app-card-link',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent],
  template: `
    <button type="button" class="cl ui-motion ui-press" [disabled]="disabled()">
      <span>{{ label() }}</span>
      <span class="cl-arrow ui-motion"><app-list-glyph name="arrow" /></span>
    </button>
  `,
  styles: `
    :host { display: inline-flex; }
    .cl {
      display: inline-flex;
      gap: var(--space-1-5);
      align-items: center;
      padding: var(--space-1) 0;
      border: 0;
      background: transparent;
      color: var(--primary-bright);
      font: inherit;
      font-size: var(--text-md);
      font-weight: 700;
      cursor: pointer;
    }
    .cl:hover:not(:disabled) span:first-child { text-decoration: underline; }
    .cl:focus-visible { border-radius: var(--radius-xs); outline: 2px solid var(--primary-bright); outline-offset: 3px; }
    .cl:disabled { cursor: not-allowed; opacity: 0.45; }
    .cl-arrow { display: inline-flex; }
    .cl:hover:not(:disabled) .cl-arrow, .cl:focus-visible .cl-arrow { transform: translateX(4px); }
  `,
})
export class CardLinkComponent {
  readonly label = input.required<string>();
  readonly disabled = input(false);
}
