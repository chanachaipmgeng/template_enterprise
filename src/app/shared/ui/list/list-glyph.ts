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
  tag: 'M3 12V4h8l10 10-8 8L3 12z M7.5 8h.01',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0',
  location: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  briefcase: 'M4 8h16v12H4z M9 8V5h6v3 M4 13h16',
  building: 'M5 21V4h9v17 M14 9h5v12 M8 8h3 M8 12h3 M8 16h3',
  heart: 'M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z',
  bus: 'M5 4h14v13H5z M5 11h14 M8 17v3 M16 17v3 M8.5 14h.01 M15.5 14h.01',
  seat: 'M8 4a2 2 0 0 1 2 2v7h7a2 2 0 0 1 2 2v3H8V4z M6 20h14',
  wallet: 'M3 7a2 2 0 0 1 2-2h13v4 M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2z M16 14.5h.01',
  filter: 'M4 5h16l-6 8v6l-4-2v-4L4 5z',
  bell: 'M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8 M13.7 20a2 2 0 0 1-3.4 0',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1 M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  cart: 'M3 4h3l2.5 11h10L21 8H7 M10 20h.01 M17 20h.01',
  money: 'M3 6h18v12H3z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M6 9h.01 M18 15h.01',
  arrow: 'M5 12h14 M13 6l6 6-6 6',
  edit: 'M4 20h4L19 9l-4-4L4 16v4z M13.5 6.5l4 4',
  compass: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M15.5 8.5l-2 5-5 2 2-5 5-2z',
  mountain: 'M3 19l6-10 4 6 2-3 6 7H3z',
  home: 'M4 11l8-7 8 7 M6 10v10h12V10 M10 20v-6h4v6',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z M9 12l2 2 4-4',
  chip: 'M7 7h10v10H7z M10 3v4 M14 3v4 M10 17v4 M14 17v4 M3 10h4 M3 14h4 M17 10h4 M17 14h4',
  palm: 'M3 20h18 M12 20V9 M12 9c-3-4-7-3-8-1 3-1 5 0 8 1z M12 9c3-4 7-3 8-1-3-1-5 0-8 1z',
  food: 'M7 3v8 M5 3v5a2 2 0 0 0 4 0V3 M7 11v10 M17 3c-2 2-2 6 0 8v10',
  fitness: 'M3 10v4 M6 7v10 M18 7v10 M21 10v4 M6 12h12',
  book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z M8 7h7',
  landmark: 'M3 10l9-6 9 6 M5 10v8 M9 10v8 M15 10v8 M19 10v8 M3 20h18',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5L19 19 M5 19l1.5-1.5 M17.5 6.5L19 5',
  lock: 'M6 11h12v9H6z M8.5 11V8a3.5 3.5 0 0 1 7 0v3 M12 15v2',
  sliders: 'M4 7h9 M17 7h3 M15 5v4 M4 17h3 M11 17h9 M9 15v4 M4 12h16',
  upload: 'M12 16V4 M7 9l5-5 5 5 M5 20h14',
  download: 'M12 4v12 M7 11l5 5 5-5 M5 20h14',
  key: 'M8 15a4 4 0 1 1 3.9-4.9L21 10v3h-3v3h-3v-2.5h-2.1A4 4 0 0 1 8 15z M7 11h.01',
  logout: 'M10 4H5v16h5 M15 8l4 4-4 4 M19 12H9',
  palette: 'M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2.2-.5-1.2.3-2.3 1.6-2.3H17a4 4 0 0 0 4-4C21 6.8 17 3 12 3z M7.5 11h.01 M10 7.5h.01 M14.5 7.5h.01',
  close: 'M6 6l12 12 M18 6L6 18',
  thumbUp: 'M7 11v9H4v-9h3z M7 11l4-7c1.7 0 2.5 1.3 2 3l-.6 2H19a2 2 0 0 1 2 2.3l-1 6A2 2 0 0 1 18 19H7',
  thumbDown: 'M7 13V4H4v9h3z M7 13l4 7c1.7 0 2.5-1.3 2-3l-.6-2H19a2 2 0 0 0 2-2.3l-1-6A2 2 0 0 0 18 5H7',
  send: 'M21 3L10 14 M21 3l-7 18-4-7-7-4 18-7z',
  attach: 'M21 11l-8.5 8.5a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 7',
  inbox: 'M4 13l2-8h12l2 8 M4 13v6h16v-6 M4 13h4l1 2h6l1-2h4',
  forward: 'M15 8l5 4.5-5 4.5 M20 12.5H10a6 6 0 0 0-6 6',
  help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5 M12 17h.01',
  copy: 'M9 9h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1z M16 9V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3',
  refresh: 'M20 12a8 8 0 1 1-2.3-5.7 M20 4v5h-5',
  stop: 'M7 7h10v10H7z',
  image: 'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z M4 17l5-5 4 4 3-3 4 4',
  video: 'M3 6h12v12H3z M15 10.5l6-3.5v10l-6-3.5',
  audio: 'M4 10v4 M8 7v10 M12 4v16 M16 8v8 M20 11v2',
  code: 'M8 7l-5 5 5 5 M16 7l5 5-5 5 M14 4l-4 16',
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
