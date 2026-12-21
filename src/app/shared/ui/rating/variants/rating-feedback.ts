import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SfButtonComponent } from '../../../sf/sf-button/sf-button';
import { SfTextAreaComponent } from '../../../sf/sf-textarea/sf-textarea';
import { RatingChoiceComponent, type RatingChoiceKind } from '../rating-choice';

export interface RatingFeedbackResult {
  value: number;
  comment: string;
}

/**
 * Feedback card: a question, five faces or five numbers, an optional comment box and a submit button.
 * After submit it swaps to a thank-you message. Call `reset()` to ask again.
 */
@Component({
  selector: 'app-rating-feedback',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RatingChoiceComponent, SfButtonComponent, SfTextAreaComponent],
  template: `
    <section class="rf">
      <div class="rf-live" aria-live="polite">
        @if (sent()) {
          <div class="rf-thanks ui-pop">
            <span class="rf-check" aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z" /></svg>
            </span>
            <strong class="rf-title">{{ copy().thanks }}</strong>
            <span class="rf-desc">{{ copy().thanksHint }}</span>
          </div>
        }
      </div>
      @if (!sent()) {
        <div class="rf-form">
          <strong class="rf-title">{{ title() || copy().overall }}</strong>
          @if (description()) {
            <span class="rf-desc">{{ description() }}</span>
          }
          <app-rating-choice [kind]="kind()" [(value)]="value" [label]="title() || copy().overall" />
          @if (withComment()) {
            <app-sf-textarea
              class="rf-comment"
              [placeholder]="copy().commentPlaceholder"
              [rows]="3"
              [value]="comment()"
              (valueChange)="comment.set($event)"
            />
          }
          <app-sf-button
            [content]="copy().submit"
            variant="primary"
            [disabled]="value() === 0"
            [stateMotion]="true"
            (clicked)="submit()"
          />
        </div>
      }
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .rf {
      padding: var(--space-6);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-panel);
      background: var(--surface-glass-strong);
      text-align: center;
    }
    .rf-form, .rf-thanks { display: grid; justify-items: center; gap: var(--space-3); }
    .rf-title { color: var(--ink); font-size: var(--text-lg); font-weight: 700; }
    .rf-desc { color: var(--muted); font-size: var(--text-md); }
    .rf-comment { width: 100%; text-align: start; }
    .rf-check {
      display: grid;
      place-items: center;
      width: 48px;
      height: 48px;
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--good) 18%, transparent);
      color: var(--good);
    }
    .rf-check svg { width: 26px; height: 26px; fill: currentColor; }
  `,
})
export class RatingFeedbackComponent {
  readonly kind = input<RatingChoiceKind>('emoji');
  readonly title = input('');
  readonly description = input('');
  readonly withComment = input(true);

  readonly submitted = output<RatingFeedbackResult>();

  protected readonly value = signal(0);
  protected readonly comment = signal('');
  protected readonly sent = signal(false);

  protected readonly copy = computed(() => {
    localeSignal();
    return {
      overall: t('ratingOverall'),
      submit: t('ratingSubmit'),
      thanks: t('ratingThanks'),
      thanksHint: t('ratingThanksHint'),
      commentPlaceholder: t('ratingCommentPlaceholder'),
    };
  });

  protected submit(): void {
    if (this.value() === 0 || this.sent()) return;
    this.sent.set(true);
    this.submitted.emit({ value: this.value(), comment: this.comment().trim() });
  }

  reset(): void {
    this.value.set(0);
    this.comment.set('');
    this.sent.set(false);
  }
}
