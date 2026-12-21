import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, model, signal } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { clampRating, formatScore, starFills } from './rating-model';

export type RatingStarsSize = 'sm' | 'md' | 'lg';

const STAR_PATH = 'M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z';

/**
 * Star rating. Read-only mode draws whole and partial stars (4.5 shows a half star). Interactive mode is a
 * radiogroup: hover previews, Arrow keys change the value, Home and End jump to the ends.
 */
@Component({
  selector: 'app-rating-stars',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet],
  host: { '[class]': '"rs-host rs-host--" + size()' },
  template: `
    <ng-template #glyph let-n>
      <span class="rs-track" aria-hidden="true">
        <svg viewBox="0 0 24 24" focusable="false"><path [attr.d]="path" /></svg>
      </span>
      <span class="rs-fill" aria-hidden="true" [style.width.%]="fillOf(n) * 100">
        <svg viewBox="0 0 24 24" focusable="false"><path [attr.d]="path" /></svg>
      </span>
    </ng-template>

    @if (readonly()) {
      <span class="rs" role="img" [attr.aria-label]="outOf()">
        @for (n of numbers(); track n) {
          <span class="rs-star">
            <ng-container [ngTemplateOutlet]="glyph" [ngTemplateOutletContext]="{ $implicit: n }" />
          </span>
        }
      </span>
    } @else {
      <div class="rs" role="radiogroup" [attr.aria-label]="copy().choose" (mouseleave)="hover.set(0)">
        @for (n of numbers(); track n) {
          <button
            type="button"
            role="radio"
            class="rs-star rs-star--button ui-press"
            [class.is-picked]="picked() === n"
            [attr.aria-checked]="n === current()"
            [attr.aria-label]="setLabel(n)"
            [attr.tabindex]="n === tabStop() ? 0 : -1"
            (mouseenter)="hover.set(n)"
            (focus)="hover.set(0)"
            (click)="choose(n)"
            (keydown)="onKey($event)"
            (animationend)="picked.set(0)"
          >
            <ng-container [ngTemplateOutlet]="glyph" [ngTemplateOutletContext]="{ $implicit: n }" />
          </button>
        }
      </div>
    }
  `,
  styles: `
    :host { display: inline-flex; --rs-size: 20px; }
    :host(.rs-host--sm) { --rs-size: 16px; }
    :host(.rs-host--lg) { --rs-size: 28px; }
    .rs { display: inline-flex; align-items: center; gap: calc(var(--rs-size) * 0.12); }
    .rs-star {
      position: relative;
      display: inline-block;
      width: var(--rs-size);
      height: var(--rs-size);
      padding: 0;
      border: 0;
      background: transparent;
      line-height: 0;
    }
    .rs-star--button { cursor: pointer; border-radius: var(--radius-xs); }
    .rs-star--button:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .rs-track, .rs-fill { position: absolute; inset: 0; overflow: hidden; }
    .rs-fill {
      right: auto;
      transition: width var(--ui-dur) var(--ui-ease);
    }
    svg { display: block; width: var(--rs-size); height: var(--rs-size); }
    .rs-track svg { fill: color-mix(in srgb, var(--muted) 38%, transparent); }
    .rs-fill svg { fill: var(--amber); }
    .rs-star--button.is-picked { animation: rs-pop calc(var(--ui-dur) * 1.6) var(--ease-back-soft) both; }
    @keyframes rs-pop {
      40% { transform: scale(1.3); }
      to { transform: scale(1); }
    }
  `,
})
export class RatingStarsComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Rating from 0 to `max`. Fractions show as partial stars when read-only. */
  readonly value = model(0);
  readonly max = input(5);
  readonly readonly = input(false);
  readonly size = input<RatingStarsSize>('md');
  /** Choosing the selected star again clears the rating. */
  readonly allowReset = input(false);

  protected readonly path = STAR_PATH;
  protected readonly hover = signal(0);
  protected readonly picked = signal(0);

  protected readonly numbers = computed(() => Array.from({ length: Math.max(1, Math.trunc(this.max())) }, (_, i) => i + 1));
  protected readonly current = computed(() => Math.round(clampRating(this.value(), this.max())));
  protected readonly tabStop = computed(() => this.current() || 1);
  protected readonly shown = computed(() => (this.readonly() ? this.value() : this.hover() || this.value()));
  private readonly fills = computed(() => starFills(this.shown(), this.max()));

  protected readonly copy = computed(() => {
    localeSignal();
    return { choose: t('ratingChoose'), setStars: t('ratingSetStars'), outOf: t('ratingOutOf') };
  });

  protected readonly outOf = computed(() =>
    this.copy()
      .outOf.replace('{value}', formatScore(this.value()))
      .replace('{max}', String(this.max())),
  );

  protected fillOf(n: number): number {
    return this.fills()[n - 1] ?? 0;
  }

  protected setLabel(n: number): string {
    return this.copy().setStars.replace('{n}', String(n));
  }

  protected choose(n: number): void {
    const next = this.allowReset() && n === this.current() ? 0 : n;
    this.value.set(next);
    this.picked.set(next);
  }

  protected onKey(event: KeyboardEvent): void {
    const max = this.numbers().length;
    const current = this.current();
    let next: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = Math.min(max, current + 1);
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = Math.max(1, current - 1);
    else if (event.key === 'Home') next = 1;
    else if (event.key === 'End') next = max;
    if (next === null) return;
    event.preventDefault();
    this.hover.set(0);
    if (next !== current) this.choose(next);
    queueMicrotask(() => {
      this.host.nativeElement.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next - 1]?.focus();
    });
  }
}
