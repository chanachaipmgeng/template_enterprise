import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { NotificationGlyphName, NotificationTone } from '../../../core/notification-model';

const PATHS: Readonly<Record<NotificationGlyphName, string>> = {
  bell: 'M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8 M13.7 20a2 2 0 0 1-3.4 0',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 11v5 M12 8h.01',
  success: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M8 12.5l2.7 2.7L16 9.8',
  warning: 'M12 3.5 2.8 19.5h18.4L12 3.5z M12 10v4.5 M12 17h.01',
  error: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M9 9l6 6 M15 9l-6 6',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  close: 'M6 6l12 12 M18 6L6 18',
  upload: 'M12 16V4 M7 9l5-5 5 5 M4 20h16',
  file: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5z M14 3v5h5',
  mail: 'M4 6h16v12H4z M4 7l8 6 8-6',
  message: 'M4 5h16v11H9l-5 4V5z',
  sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z M18 16l.8 2.2L21 19l-2.2.8L18 22l-.8-2.2L15 19l2.2-.8L18 16z',
  gift: 'M4 10h16v10H4z M3 7h18v3H3z M12 7v13 M12 7c-1-3-5-3-5-1s3 1 5 1 5 1 5-1-4-2-5 1',
  card: 'M3 6h18v12H3z M3 10h18',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z',
};

export const TONE_GLYPH: Readonly<Record<NotificationTone, NotificationGlyphName>> = {
  info: 'info',
  success: 'success',
  warning: 'warning',
  error: 'error',
};

/** Small line icon for the notification blocks. It follows the text colour and is hidden from screen readers. */
@Component({
  selector: 'app-notification-glyph',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path [attr.d]="path()" /></svg>`,
  styles: `
    :host { display: inline-flex; flex: none; }
    svg {
      width: 1em;
      height: 1em;
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  `,
})
export class NotificationGlyphComponent {
  readonly name = input.required<NotificationGlyphName>();
  protected readonly path = computed(() => PATHS[this.name()]);
}
