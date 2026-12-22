import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ListGlyphComponent } from '../list/list-glyph';

/** A check list for a benefits card. Rows rise in one after another when the card appears. */
@Component({
  selector: 'app-card-benefits',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent],
  template: `
    <ul class="cb">
      @for (item of items(); track item; let i = $index) {
        <li class="cb-item ui-rise" [style.--i]="i + 2">
          <span class="cb-mark ui-motion"><app-list-glyph name="check" /></span>
          <span>{{ item }}</span>
        </li>
      }
    </ul>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .cb { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }
    .cb-item { display: flex; gap: var(--space-2); align-items: flex-start; color: var(--ink); font-size: var(--text-sm); line-height: var(--leading-snug); }
    .cb-mark {
      display: inline-grid;
      flex: none;
      place-items: center;
      width: 20px;
      height: 20px;
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--good) 22%, transparent);
      color: var(--good);
      font-size: var(--text-sm);
    }
    :host-context(.cc:hover) .cb-mark { background: var(--good); color: var(--on-primary); }
  `,
})
export class CardBenefitsComponent {
  readonly items = input.required<readonly string[]>();
}
