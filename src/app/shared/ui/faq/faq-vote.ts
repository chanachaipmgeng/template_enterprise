import { ChangeDetectionStrategy, Component, computed, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { ListGlyphComponent } from '../list/list-glyph';

/**
 * "Was this answer helpful?" with a yes and a no button. After a vote the buttons give way to a thank-you line,
 * and the vote is sent once through `voted`. Both buttons carry words, not only an icon.
 */
@Component({
  selector: 'app-faq-vote',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent],
  template: `
    <div class="fv" role="group" [attr.aria-label]="copy().ask">
      @if (choice() === null) {
        <span class="fv-ask">{{ copy().ask }}</span>
        <button type="button" class="fv-btn ui-motion ui-press" (click)="vote(true)">
          <app-list-glyph name="thumbUp" />{{ copy().yes }}
        </button>
        <button type="button" class="fv-btn ui-motion ui-press" (click)="vote(false)">
          <app-list-glyph name="thumbDown" />{{ copy().no }}
        </button>
      } @else {
        <span class="fv-thanks ui-pop" role="status">
          <app-list-glyph [name]="choice() ? 'thumbUp' : 'thumbDown'" [filled]="true" />{{ copy().thanks }}
        </span>
      }
    </div>
  `,
  styles: `
    :host { display: block; }
    .fv { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); color: var(--muted); font-size: var(--text-sm); }
    .fv-ask { margin-inline-end: var(--space-1); }
    .fv-btn {
      display: inline-flex;
      align-items: center;
      gap: var(--space-1-5);
      padding: var(--space-1) var(--space-2-5);
      border: 1px solid var(--line);
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--ink);
      font: inherit;
      cursor: pointer;
    }
    .fv-btn:hover { border-color: var(--primary-bright); background: color-mix(in srgb, var(--primary-bright) 10%, transparent); }
    .fv-btn:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .fv-thanks { display: inline-flex; align-items: center; gap: var(--space-1-5); color: var(--good); }
  `,
})
export class FaqVoteComponent {
  /** `true` for helpful, `false` for not helpful. Sent once per question. */
  readonly voted = output<boolean>();

  protected readonly choice = signal<boolean | null>(null);
  protected readonly copy = computed(
    () => (
      localeSignal(),
      {
        ask: t('faqHelpful'),
        yes: t('faqHelpfulYes'),
        no: t('faqHelpfulNo'),
        thanks: t('faqThanks'),
      }
    ),
  );

  protected vote(helpful: boolean): void {
    if (this.choice() !== null) return;
    this.choice.set(helpful);
    this.voted.emit(helpful);
  }
}
