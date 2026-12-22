import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ListGlyphComponent, type ListGlyphName } from './list-glyph';

export type ListActionTone = 'default' | 'danger';

/**
 * Round icon button for a row (star, reply, delete, bookmark). Bind `(click)` on the element.
 * `label` names the button for screen readers and the tooltip. Pass `pressed` for a toggle, and leave it
 * `null` for a plain button.
 */
@Component({
  selector: 'app-list-action',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent],
  host: { '[attr.data-tone]': 'tone()', '[class.is-pressed]': 'pressed() === true' },
  template: `
    <button
      type="button"
      class="la ui-motion ui-press"
      [disabled]="disabled()"
      [attr.aria-label]="label()"
      [attr.title]="label()"
      [attr.aria-pressed]="pressed()"
    >
      <app-list-glyph [name]="icon()" [filled]="pressed() === true && fillWhenPressed()" />
    </button>
  `,
  styles: `
    :host { display: inline-flex; flex: none; }
    .la {
      display: inline-grid;
      place-items: center;
      width: 32px;
      height: 32px;
      padding: 0;
      border: 0;
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--muted);
      font-size: var(--text-lg);
      cursor: pointer;
    }
    .la:hover:not(:disabled) { background: color-mix(in srgb, var(--ink) 8%, transparent); color: var(--ink); }
    .la:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .la:disabled { cursor: not-allowed; opacity: 0.45; }
    :host(.is-pressed) .la { color: var(--amber); }
    /* A toggle that turns on bounces once. Reduced motion zeroes --ui-dur, so it does not move. */
    :host(.is-pressed) app-list-glyph { animation: la-bounce calc(var(--ui-dur) * 2.5) var(--ui-ease); }
    @keyframes la-bounce {
      0% { transform: scale(0.6); }
      55% { transform: scale(1.3); }
      100% { transform: scale(1); }
    }
    :host([data-tone='danger']) .la:hover:not(:disabled) { background: color-mix(in srgb, var(--bad) 14%, transparent); color: var(--bad); }
    @media (pointer: coarse) {
      .la { width: 40px; height: 40px; }
    }
  `,
})
export class ListActionComponent {
  readonly icon = input.required<ListGlyphName>();
  readonly label = input.required<string>();
  readonly pressed = input<boolean | null>(null);
  readonly tone = input<ListActionTone>('default');
  readonly disabled = input(false);
  /** Fill the icon while pressed. Turn off for icons that do not read well filled. */
  readonly fillWhenPressed = input(true);
}
