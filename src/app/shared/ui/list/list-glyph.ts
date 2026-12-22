import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const PATHS = {
  star: 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.9L12 3.5z',
  reply: 'M9 8L4 12.5 9 17 M4 12.5h10a6 6 0 0 1 6 6',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  more: 'M5 12h.01 M12 12h.01 M19 12h.01',
  drag: 'M9 6h.01 M15 6h.01 M9 12h.01 M15 12h.01 M9 18h.01 M15 18h.01',
  trash: 'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13 M10 11v5 M14 11v5',
  bookmark: 'M6 4h12v17l-6-4-6 4V4z',
  share:
    'M8 12l8-5 M8 12l8 5 M6 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z M18 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z M18 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  plus: 'M12 5v14 M5 12h14',
  minus: 'M5 12h14',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M21 21l-4.5-4.5',
  chevron: 'M9 6l6 6-6 6',
  up: 'M6 15l6-6 6 6',
  down: 'M6 9l6 6 6-6',
  calendar: 'M4 6h16v14H4z M4 10h16 M8 3v4 M16 3v4',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2',
  team: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M2.5 20a6.5 6.5 0 0 1 13 0 M16 4.3a3.5 3.5 0 0 1 0 6.4 M18.5 14a6.5 6.5 0 0 1 3 6',
  mail: 'M4 6h16v12H4z M4 7l8 6 8-6',
  chat: 'M4 5h16v11H9l-5 4V5z',
  news: 'M4 10v4h3l7 4V6L7 10H4z M17 9a4 4 0 0 1 0 6',
  task: 'M5 4h14v16H5z M8.5 9.5l1.5 1.5 3-3 M8.5 15h7',
  sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z M18 16l.8 2.2L21 19l-2.2.8L18 22l-.8-2.2L15 19l2.2-.8L18 16z',
  bag: 'M12 3l8 4v10l-8 4-8-4V7l8-4z M4 7l8 4 8-4 M12 11v10',
  folder: 'M3 6h6l2 2h10v12H3z',
  doc: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5z M14 3v5h5',
  sheet: 'M5 4h14v16H5z M5 9h14 M5 14h14 M10 9v11',
  slides: 'M3 5h18v11H3z M12 16v4 M8 20h8',
  text: 'M6 4h12v16H6z M9 9h6 M9 13h6 M9 17h3',
  form: 'M5 4h14v16H5z M8 9l1.5 1.5L12 8 M14 9.5h2.5 M8 15l1.5 1.5L12 14 M14 15.5h2.5',
} as const;

export type ListGlyphName = keyof typeof PATHS;

/** Names of the glyphs the list blocks draw, for pickers and tests. */
export const LIST_GLYPHS = Object.keys(PATHS) as readonly ListGlyphName[];

/**
 * Small line icon for the list blocks. It follows the text colour and is hidden from screen readers,
 * so the button or row that holds it must carry the label. `filled` fills the shape (star, bookmark).
 */
@Component({
  selector: 'app-list-glyph',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.is-filled]': 'filled()' },
  template: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" [attr.stroke-width]="width()"><path [attr.d]="path()" /></svg>`,
  styles: `
    :host { display: inline-flex; flex: none; }
    svg {
      width: 1em;
      height: 1em;
      fill: none;
      stroke: currentColor;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    :host(.is-filled) svg { fill: currentColor; }
  `,
})
export class ListGlyphComponent {
  readonly name = input.required<ListGlyphName>();
  readonly filled = input(false);

  protected readonly path = computed(() => PATHS[this.name()]);
  /** Dots (more, drag) need a thick stroke to be seen. */
  protected readonly width = computed(() => (this.name() === 'more' || this.name() === 'drag' ? 3.4 : 2));
}
