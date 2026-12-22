import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { toneVar, type CardTone } from '../content-card/card-model';
import { ListGlyphComponent, type ListGlyphName } from '../list/list-glyph';

/**
 * The tinted square that holds a prompt card's icon. Decorative: the title next to it names the card.
 * The tint comes from `tone`, so a row of cards can have different colors without any hex values.
 */
@Component({
  selector: 'app-prompt-card-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent],
  host: { 'aria-hidden': 'true', '[style.--pc-tone]': 'tint()', '[attr.data-small]': 'small() || null' },
  template: `<app-list-glyph [name]="glyph()" />`,
  styles: `
    :host {
      display: inline-grid;
      flex: none;
      place-items: center;
      width: 2.75rem;
      height: 2.75rem;
      border-radius: var(--radius-md);
      background: color-mix(in srgb, var(--pc-tone, var(--primary-bright)) 18%, transparent);
      color: color-mix(in srgb, var(--pc-tone, var(--primary-bright)) 80%, var(--ink));
      font-size: 1.375rem;
    }
    :host([data-small]) { width: 2.25rem; height: 2.25rem; font-size: 1.125rem; }
  `,
})
export class PromptCardIconComponent {
  readonly glyph = input.required<ListGlyphName>();
  readonly tone = input<CardTone | undefined>(undefined);
  readonly small = input(false);

  protected readonly tint = computed(() => toneVar(this.tone() ?? 'primary'));
}
