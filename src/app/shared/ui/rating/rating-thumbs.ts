import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';

export type RatingThumbsValue = 'up' | 'down' | null;
export type RatingThumbsVariant = 'round' | 'inline';

const THUMB_PATH =
  'M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z';

/**
 * Thumbs up and down answer. `round` is two large discs with captions, `inline` is two compact pills
 * (for a "was this helpful" line). Choosing the same thumb again clears it.
 */
@Component({
  selector: 'app-rating-thumbs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': '"rt-host rt-host--" + variant()' },
  template: `
    <div class="rt" role="group" [attr.aria-label]="label() || copy().wasHelpful">
      <button
        type="button"
        class="rt-btn rt-btn--up ui-press"
        [class.is-on]="value() === 'up'"
        [attr.aria-pressed]="value() === 'up'"
        [attr.aria-label]="copy().up"
        (click)="toggle('up')"
      >
        <span class="rt-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" focusable="false"><path [attr.d]="path" /></svg>
        </span>
        <span class="rt-text">{{ upText() || copy().yes }}</span>
      </button>
      <button
        type="button"
        class="rt-btn rt-btn--down ui-press"
        [class.is-on]="value() === 'down'"
        [attr.aria-pressed]="value() === 'down'"
        [attr.aria-label]="copy().down"
        (click)="toggle('down')"
      >
        <span class="rt-icon rt-icon--down" aria-hidden="true">
          <svg viewBox="0 0 24 24" focusable="false"><path [attr.d]="path" /></svg>
        </span>
        <span class="rt-text">{{ downText() || copy().no }}</span>
      </button>
    </div>
  `,
  styles: `
    :host { display: inline-block; }
    .rt { display: inline-flex; align-items: flex-start; gap: var(--space-3); }
    .rt-btn {
      --rt-tone: var(--good);
      display: inline-flex;
      align-items: center;
      border: 1px solid var(--border-glass);
      background: transparent;
      color: var(--muted);
      font: inherit;
      cursor: pointer;
      transition:
        background-color var(--ui-dur) var(--ui-ease),
        border-color var(--ui-dur) var(--ui-ease),
        color var(--ui-dur) var(--ui-ease),
        box-shadow var(--ui-dur) var(--ui-ease),
        transform var(--ui-dur) var(--ui-ease);
    }
    .rt-btn--down { --rt-tone: var(--bad); }
    .rt-btn:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .rt-btn:hover { color: var(--ink); border-color: color-mix(in srgb, var(--rt-tone) 55%, var(--border-glass)); }
    .rt-icon { display: grid; place-items: center; transition: transform var(--ui-dur) var(--ease-back-soft); }
    .rt-icon--down { transform: rotate(180deg); }
    .rt-btn.is-on .rt-icon { transform: scale(1.18); }
    .rt-btn.is-on .rt-icon--down { transform: rotate(180deg) scale(1.18); }
    svg { display: block; width: 100%; height: 100%; fill: currentColor; }

    /* inline: small bordered pills */
    :host(.rt-host--inline) .rt { gap: var(--space-2); }
    :host(.rt-host--inline) .rt-btn {
      gap: var(--space-1-5);
      padding: var(--space-1-5) var(--space-3);
      border-radius: var(--radius-pill);
      font-size: var(--text-sm);
      font-weight: 600;
    }
    :host(.rt-host--inline) .rt-icon { width: 16px; height: 16px; }
    :host(.rt-host--inline) .rt-btn.is-on {
      border-color: var(--rt-tone);
      background: color-mix(in srgb, var(--rt-tone) 14%, transparent);
      color: var(--rt-tone);
    }

    /* round: large discs with a caption below */
    :host(.rt-host--round) .rt-btn {
      flex-direction: column;
      gap: var(--space-1-5);
      padding: 0;
      border: 0;
      border-radius: var(--radius-md);
      background: transparent;
    }
    :host(.rt-host--round) .rt-btn:hover { border-color: transparent; }
    :host(.rt-host--round) .rt-icon {
      width: 52px;
      height: 52px;
      border-radius: var(--radius-pill);
      border: 1px solid var(--border-glass);
      background: color-mix(in srgb, var(--rt-tone) 8%, transparent);
      color: var(--rt-tone);
      transition:
        background-color var(--ui-dur) var(--ui-ease),
        border-color var(--ui-dur) var(--ui-ease),
        color var(--ui-dur) var(--ui-ease),
        transform var(--ui-dur) var(--ease-back-soft);
    }
    :host(.rt-host--round) .rt-icon svg { width: 22px; height: 22px; }
    :host(.rt-host--round) .rt-btn:hover .rt-icon { background: color-mix(in srgb, var(--rt-tone) 18%, transparent); }
    :host(.rt-host--round) .rt-btn.is-on .rt-icon {
      border-color: var(--rt-tone);
      background: var(--rt-tone);
      color: var(--on-primary);
    }
    :host(.rt-host--round) .rt-text { font-size: var(--text-sm); font-weight: 600; }
    :host(.rt-host--round) .rt-btn.is-on { color: var(--ink); }
  `,
})
export class RatingThumbsComponent {
  readonly value = model<RatingThumbsValue>(null);
  readonly variant = input<RatingThumbsVariant>('inline');
  /** Accessible name of the group. */
  readonly label = input('');
  /** Visible captions. Default to the localized yes and no. */
  readonly upText = input('');
  readonly downText = input('');

  protected readonly path = THUMB_PATH;

  protected readonly copy = computed(() => {
    localeSignal();
    return {
      wasHelpful: t('ratingWasHelpful'),
      up: t('ratingThumbUp'),
      down: t('ratingThumbDown'),
      yes: t('ratingYes'),
      no: t('ratingNo'),
    };
  });

  protected toggle(next: 'up' | 'down'): void {
    this.value.set(this.value() === next ? null : next);
  }
}
