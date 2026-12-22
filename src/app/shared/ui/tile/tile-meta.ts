import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ListGlyphComponent, type ListGlyphName } from '../list/list-glyph';

export interface TileFact {
  icon?: ListGlyphName;
  /** Name of the fact, for example "Requester". It is read by screen readers, and shown when `labelled` is on. */
  label?: string;
  text: string;
}

/** A wrapping row of small facts: an icon, an optional label and a value. */
@Component({
  selector: 'app-tile-meta',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent],
  template: `
    <ul class="tm">
      @for (fact of facts(); track $index) {
        <li class="tm-item">
          @if (fact.icon) {
            <app-list-glyph [name]="fact.icon" />
          }
          @if (fact.label) {
            <span [class.ui-visually-hidden]="!labelled()">{{ fact.label }}:</span>
          }
          <span class="tm-text">{{ fact.text }}</span>
        </li>
      }
    </ul>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .tm { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-4); margin: 0; padding: 0; list-style: none; }
    .tm-item { display: inline-flex; gap: var(--space-1-5); align-items: center; color: var(--muted); font-size: var(--text-sm); }
    .tm-text { color: var(--ink); }
  `,
})
export class TileMetaComponent {
  readonly facts = input.required<readonly TileFact[]>();
  /** Show the label next to the value, for example "Requester: Emma". */
  readonly labelled = input(false);
}
