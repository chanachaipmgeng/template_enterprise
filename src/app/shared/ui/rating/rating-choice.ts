import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, model } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { scoreTone } from './rating-model';

export type RatingChoiceKind = 'emoji' | 'number';

export interface RatingChoiceOption {
  value: number;
  label: string;
  /** Shown instead of the number in `emoji` mode. */
  emoji?: string;
}

const EMOJI = ['\u{1F621}', '\u{1F620}', '\u{1F615}', '\u{1F604}', '\u{1F929}'] as const;

/**
 * One-of-five answer row. `emoji` shows faces with captions, `number` shows round buttons tinted from red to green.
 * A radiogroup: Arrow keys change the choice, Home and End jump to the ends.
 */
@Component({
  selector: 'app-rating-choice',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="rc" role="radiogroup" [class.rc--emoji]="kind() === 'emoji'" [attr.aria-label]="label() || copy().choose">
      @for (option of resolved(); track option.value) {
        <button
          type="button"
          role="radio"
          class="rc-btn ui-press"
          [class.is-selected]="option.value === value()"
          [attr.data-tone]="tone(option.value)"
          [attr.aria-checked]="option.value === value()"
          [attr.aria-label]="option.label"
          [attr.tabindex]="option.value === tabStop() ? 0 : -1"
          (click)="choose(option.value)"
          (keydown)="onKey($event)"
        >
          <span class="rc-face" aria-hidden="true">{{ kind() === 'emoji' ? option.emoji : option.value }}</span>
          @if (kind() === 'emoji') {
            <span class="rc-caption" aria-hidden="true">{{ option.label }}</span>
          }
        </button>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .rc { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: center; gap: var(--space-3); }
    .rc-btn {
      --rc-tone: var(--primary);
      display: grid;
      justify-items: center;
      gap: var(--space-1-5);
      padding: 0;
      border: 0;
      background: transparent;
      color: var(--ink);
      font: inherit;
      cursor: pointer;
      border-radius: var(--radius-md);
    }
    .rc-btn:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 3px; }
    .rc-btn[data-tone='bad'] { --rc-tone: var(--bad); }
    .rc-btn[data-tone='coral'] { --rc-tone: var(--coral); }
    .rc-btn[data-tone='amber'] { --rc-tone: var(--amber); }
    .rc-btn[data-tone='good'] { --rc-tone: var(--good); }

    /* Numbers: pastel disc at rest, solid when chosen. */
    .rc-face {
      display: grid;
      place-items: center;
      width: 36px;
      height: 36px;
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--rc-tone) 16%, transparent);
      color: var(--ink);
      font-size: var(--text-md);
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      transition:
        background-color var(--ui-dur) var(--ui-ease),
        box-shadow var(--ui-dur) var(--ui-ease),
        transform var(--ui-dur) var(--ease-back-soft),
        filter var(--ui-dur) var(--ui-ease),
        opacity var(--ui-dur) var(--ui-ease);
    }
    .rc-btn:hover .rc-face { background: color-mix(in srgb, var(--rc-tone) 30%, transparent); transform: translateY(-1px); }
    .rc-btn.is-selected .rc-face {
      background: color-mix(in srgb, var(--rc-tone) 62%, transparent);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--rc-tone) 24%, transparent);
    }

    /* Emoji: dimmed and gray at rest, color and lift on hover or when chosen. */
    .rc--emoji { gap: var(--space-4); }
    .rc--emoji .rc-btn { min-width: 56px; }
    .rc--emoji .rc-face {
      width: 40px;
      height: 40px;
      background: transparent;
      font-size: 30px;
      font-weight: 400;
      filter: grayscale(0.85);
      opacity: 0.7;
    }
    .rc--emoji .rc-btn:hover .rc-face { background: transparent; filter: none; opacity: 1; transform: translateY(-2px) scale(1.1); }
    .rc--emoji .rc-btn.is-selected .rc-face {
      background: color-mix(in srgb, var(--rc-tone) 16%, transparent);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--rc-tone) 38%, transparent);
      filter: none;
      opacity: 1;
      transform: scale(1.14);
    }
    @media (max-width: 520px) {
      .rc--emoji { flex-wrap: nowrap; gap: var(--space-1); }
      .rc--emoji .rc-btn { min-width: 0; flex: 1 1 0; }
    }
    .rc-caption { color: var(--muted); font-size: var(--text-sm); transition: color var(--ui-dur) var(--ui-ease); }
    .rc-btn.is-selected .rc-caption,
    .rc-btn:hover .rc-caption { color: var(--ink); }
  `,
})
export class RatingChoiceComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly kind = input<RatingChoiceKind>('emoji');
  /** Custom options. Without it, five default options are used. */
  readonly options = input<readonly RatingChoiceOption[] | null>(null);
  /** Selected value, 0 for none. */
  readonly value = model(0);
  /** Accessible name of the group. */
  readonly label = input('');

  protected readonly copy = computed(() => {
    localeSignal();
    return {
      choose: t('ratingChoose'),
      labels: [t('ratingPoor'), t('ratingUnhappy'), t('ratingAverage'), t('ratingGood'), t('ratingExcellent')],
    };
  });

  protected readonly resolved = computed<readonly RatingChoiceOption[]>(
    () =>
      this.options() ??
      this.copy().labels.map((label, index) => ({ value: index + 1, label, emoji: EMOJI[index] })),
  );

  protected readonly tabStop = computed(() => {
    const values = this.resolved().map((option) => option.value);
    return values.includes(this.value()) ? this.value() : (values[0] ?? 0);
  });

  protected tone(value: number): string {
    return scoreTone(value, this.resolved().length);
  }

  protected choose(value: number): void {
    this.value.set(value);
  }

  protected onKey(event: KeyboardEvent): void {
    const values = this.resolved().map((option) => option.value);
    const index = Math.max(0, values.indexOf(this.value()));
    let next: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = Math.min(values.length - 1, index + 1);
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = Math.max(0, index - 1);
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = values.length - 1;
    if (next === null) return;
    event.preventDefault();
    this.choose(values[next]!);
    queueMicrotask(() => {
      this.host.nativeElement.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
    });
  }
}
