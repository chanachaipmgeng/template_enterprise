import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ListGlyphComponent, type ListGlyphName } from './list-glyph';

export type ListLeadTone = 'primary' | 'good' | 'amber' | 'bad' | 'teal' | 'violet' | 'coral' | 'cyan' | 'muted';
export type ListLeadSize = 'md' | 'lg';

/**
 * Tinted tile for the start of a row: an icon (`glyph`) or a short text such as a dial code (`text`).
 * Use `shape="square"` for products and files. Decorative: the row text names the item.
 */
@Component({
  selector: 'app-list-lead',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent],
  host: {
    '[attr.data-tone]': 'tone()',
    '[attr.data-shape]': 'shape()',
    '[attr.data-size]': 'size()',
    'aria-hidden': 'true',
  },
  template: `
    @if (glyph(); as name) {
      <app-list-glyph [name]="name" />
    } @else {
      <span class="ll-text">{{ text() }}</span>
    }
  `,
  styles: `
    :host {
      --ll-tone: var(--primary-bright);
      display: inline-grid;
      flex: none;
      place-items: center;
      width: 36px;
      height: 36px;
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--ll-tone) 18%, transparent);
      color: var(--ll-tone);
      font-size: var(--text-lg);
    }
    :host([data-size='lg']) { width: 56px; height: 56px; font-size: var(--text-xl); }
    :host([data-shape='square']) { border-radius: var(--radius-tile); }
    :host([data-tone='good']) { --ll-tone: var(--good); }
    :host([data-tone='amber']) { --ll-tone: var(--amber); }
    :host([data-tone='bad']) { --ll-tone: var(--bad); }
    :host([data-tone='teal']) { --ll-tone: var(--teal); }
    :host([data-tone='violet']) { --ll-tone: var(--violet); }
    :host([data-tone='coral']) { --ll-tone: var(--coral); }
    :host([data-tone='cyan']) { --ll-tone: var(--cyan); }
    :host([data-tone='muted']) { --ll-tone: var(--muted); }
    .ll-text { font-size: var(--text-xs); font-weight: 800; letter-spacing: 0.02em; }
  `,
})
export class ListLeadComponent {
  readonly glyph = input<ListGlyphName | null>(null);
  readonly text = input('');
  readonly tone = input<ListLeadTone>('primary');
  readonly shape = input<'round' | 'square'>('round');
  readonly size = input<ListLeadSize>('md');
}
