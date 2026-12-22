import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * The surface of one prompt card. Put it inside `app-prompt-card-grid` (the host has the `listitem` role, or `none` with `itemRole`) and fill it
 * with the card's own content, usually one native button or label that covers the card.
 *
 * `selected` draws the chosen state with an accent border and fill (a variant must also say it in text), `disabled` dims
 * the card. A focus ring shows around the whole card when anything inside it has keyboard focus.
 *
 * Motion: the entrance (`ui-rise`) runs on the host and the hover lift on the inner surface, because an entrance that
 * fills forwards would otherwise pin `transform` and stop the lift.
 */
@Component({
  selector: 'app-prompt-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.role]': 'itemRole()',
    class: 'ui-rise',
    '[style.--i]': 'index()',
    '[attr.data-selected]': 'selected() || null',
    '[attr.data-disabled]': 'disabled() || null',
  },
  template: `<div class="pcs ui-panel ui-motion ui-lift"><ng-content /></div>`,
  styles: `
    :host { display: block; min-width: 0; }
    :host(:focus-within) { position: relative; z-index: var(--z-raised); }
    .pcs { --panel-pad: 0; position: relative; display: grid; height: 100%; overflow: hidden; }
    :host([data-selected]) .pcs {
      border-color: var(--primary-bright);
      background: color-mix(in srgb, var(--primary-bright) 12%, var(--card));
    }
    :host([data-disabled]) .pcs { opacity: 0.55; box-shadow: none; }
    :host([data-disabled]) .pcs:hover { transform: none; box-shadow: none; }
    :host(:has(:focus-visible)) .pcs { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
  `,
})
export class PromptCardComponent {
  /** Position in the grid, for the staggered entrance. */
  readonly index = input(0);
  /** `listitem` inside a list; `none` when the grid is a radio group and the radios are the items. */
  readonly itemRole = input<'listitem' | 'none'>('listitem');
  readonly selected = input(false);
  readonly disabled = input(false);
}
