import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ListGlyphComponent, type ListGlyphName } from '../list/list-glyph';
import type { CardTone } from './card-model';

/**
 * The picture area of a card. Cards in this template carry no remote images, so the cover is a tinted gradient with
 * a large icon and two soft shapes. Decorative: the title next to it names the card.
 *
 * `inset` draws it with rounded corners and a margin (the "spacious" cards), `fill` stretches it to the height of a
 * split card. When the card is hovered or focused the icon and shapes drift a little (`ui-motion`, so reduced motion keeps them still).
 */
@Component({
  selector: 'app-card-media',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent],
  host: {
    'aria-hidden': 'true',
    '[attr.data-tone]': 'tone()',
    '[attr.data-inset]': 'inset() || null',
    '[attr.data-fill]': 'fill() || null',
    '[style.--cm-ratio]': 'ratio()',
  },
  template: `
    <span class="cm-shape cm-shape--a ui-motion"></span>
    <span class="cm-shape cm-shape--b ui-motion"></span>
    <span class="cm-glyph ui-motion"><app-list-glyph [name]="glyph()" /></span>
  `,
  styles: `
    :host {
      --cm-tone: var(--primary-bright);
      position: relative;
      display: grid;
      place-items: center;
      aspect-ratio: var(--cm-ratio, 16 / 9);
      overflow: hidden;
      background: linear-gradient(
        135deg,
        color-mix(in srgb, var(--cm-tone) 42%, var(--card)),
        color-mix(in srgb, var(--cm-tone) 12%, var(--card))
      );
    }
    :host([data-inset]) { margin: var(--space-3) var(--space-3) 0; border-radius: var(--radius-md); }
    :host([data-fill]) { height: 100%; min-height: 160px; aspect-ratio: auto; }
    :host([data-tone='teal']) { --cm-tone: var(--teal); }
    :host([data-tone='violet']) { --cm-tone: var(--violet); }
    :host([data-tone='coral']) { --cm-tone: var(--coral); }
    :host([data-tone='cyan']) { --cm-tone: var(--cyan); }
    :host([data-tone='amber']) { --cm-tone: var(--amber); }
    :host([data-tone='good']) { --cm-tone: var(--good); }
    .cm-shape { position: absolute; border-radius: var(--radius-pill); background: color-mix(in srgb, var(--cm-tone) 26%, transparent); }
    .cm-shape--a { top: -22%; inset-inline-end: -8%; width: 52%; aspect-ratio: 1; }
    .cm-shape--b { bottom: -30%; inset-inline-start: -6%; width: 40%; aspect-ratio: 1; background: color-mix(in srgb, var(--cm-tone) 16%, transparent); }
    .cm-glyph { position: relative; display: inline-flex; color: color-mix(in srgb, var(--cm-tone) 78%, var(--ink)); font-size: 56px; }
    /* The card (.cc) owns the hover and focus, so the cover reacts to the whole card. */
    :host-context(.cc:hover) .cm-glyph, :host-context(app-content-card:focus-within) .cm-glyph { transform: scale(1.14) rotate(-5deg); }
    :host-context(.cc:hover) .cm-shape--a, :host-context(app-content-card:focus-within) .cm-shape--a { transform: scale(1.18) translate(-4%, 6%); }
    :host-context(.cc:hover) .cm-shape--b, :host-context(app-content-card:focus-within) .cm-shape--b { transform: scale(1.2) translate(6%, -6%); }
  `,
})
export class CardMediaComponent {
  readonly glyph = input<ListGlyphName>('compass');
  readonly tone = input<CardTone>('primary');
  /** Width over height, for example `16 / 9`. Ignored when `fill` is on. */
  readonly ratio = input('16 / 9');
  readonly inset = input(false);
  readonly fill = input(false);
}
