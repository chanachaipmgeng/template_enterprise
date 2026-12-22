import { ChangeDetectionStrategy, Component, computed, effect, input, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { prefersReducedMotion } from '../../motion/count-up';
import { ListGlyphComponent } from '../list/list-glyph';
import { FaqVoteComponent } from './faq-vote';
import { revealCount, type FaqItem } from './faq-model';

/**
 * The reply of the AI assistant. While `thinking` it shows a short "looking for an answer" line; then the answer types
 * out letter by letter (all at once in reduced motion), and the sources and the "was this helpful" row rise in after it.
 * An empty `answer` shows the "not found" message instead. A source is a question of the FAQ; picking one emits it.
 */
@Component({
  selector: 'app-faq-ai-answer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent, FaqVoteComponent],
  template: `
    <section class="fa" [attr.aria-label]="copy().name" [attr.aria-busy]="busy()">
      @if (question()) {
        <p class="fa-q ui-pop">{{ question() }}</p>
      }
      <div class="fa-reply ui-panel">
        <header class="fa-head">
          <span class="fa-badge" aria-hidden="true"><app-list-glyph name="sparkle" [filled]="true" /></span>
          <strong>{{ copy().name }}</strong>
        </header>

        @if (thinking()) {
          <p class="fa-thinking ui-fade" role="status">
            {{ copy().thinking }}
            <span class="fa-dots" aria-hidden="true">
              <i class="ui-rise" style="--i: 0"></i><i class="ui-rise" style="--i: 1"></i><i class="ui-rise" style="--i: 2"></i>
            </span>
          </p>
        } @else if (answer()) {
          <p class="fa-text" aria-live="polite">{{ visible() }}</p>
          @if (done()) {
            @if (sources().length) {
              <div class="fa-sources ui-rise">
                <span class="ui-eyebrow">{{ copy().sources }}</span>
                <ul class="fa-list">
                  @for (source of sources(); track source.id) {
                    <li>
                      <button type="button" class="fa-source ui-motion ui-press" (click)="sourceOpened.emit(source)">
                        <app-list-glyph name="link" />{{ source.question }}
                      </button>
                    </li>
                  }
                </ul>
              </div>
            }
            <div class="fa-foot ui-rise" style="--i: 1">
              <app-faq-vote (voted)="voted.emit($event)" />
            </div>
          }
        } @else {
          <p class="fa-text ui-fade">{{ copy().none }}</p>
        }
        <p class="fa-note">{{ copy().note }}</p>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .fa { display: grid; gap: var(--space-3); min-width: 0; }
    .fa-q {
      justify-self: end;
      max-width: min(100%, 36rem);
      margin: 0;
      padding: var(--space-2) var(--space-3-5);
      border-radius: var(--radius-lg) var(--radius-lg) var(--radius-xs) var(--radius-lg);
      background: color-mix(in srgb, var(--primary-bright) 22%, transparent);
      overflow-wrap: anywhere;
    }
    .fa-reply { --panel-pad: var(--space-4); display: grid; gap: var(--space-3); }
    .fa-head { display: flex; align-items: center; gap: var(--space-2); }
    .fa-badge {
      display: inline-grid;
      place-items: center;
      width: 28px;
      height: 28px;
      border-radius: var(--radius-pill);
      background: linear-gradient(135deg, var(--primary-bright), color-mix(in srgb, var(--primary-bright) 40%, var(--ink)));
      color: var(--on-primary, var(--ink));
    }
    .fa-text { margin: 0; line-height: 1.7; overflow-wrap: anywhere; }
    .fa-thinking { display: flex; align-items: center; gap: var(--space-2); margin: 0; color: var(--muted); }
    .fa-dots { display: inline-flex; gap: var(--space-1); }
    .fa-dots i { width: 6px; height: 6px; border-radius: var(--radius-pill); background: var(--primary-bright); }
    .fa-sources { display: grid; gap: var(--space-2); }
    .fa-list { display: flex; flex-wrap: wrap; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }
    .fa-source {
      display: inline-flex;
      align-items: center;
      gap: var(--space-1-5);
      padding: var(--space-1-5) var(--space-3);
      border: 1px solid var(--line);
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--ink);
      font: inherit;
      font-size: var(--text-sm);
      text-align: start;
      cursor: pointer;
    }
    .fa-source:hover { border-color: var(--primary-bright); background: color-mix(in srgb, var(--primary-bright) 10%, transparent); }
    .fa-source:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .fa-note { margin: 0; color: var(--muted); font-size: var(--text-xs); }
  `,
})
export class FaqAiAnswerComponent {
  /** The question the person asked, drawn as their bubble. */
  readonly question = input('');
  /** Full text of the reply. An empty string means nothing matched. */
  readonly answer = input('');
  readonly sources = input<readonly FaqItem[]>([]);
  readonly thinking = input(false);
  readonly sourceOpened = output<FaqItem>();
  readonly voted = output<boolean>();

  private readonly shown = signal(0);
  protected readonly visible = computed(() => this.answer().slice(0, this.shown()));
  protected readonly done = computed(() => this.shown() >= this.answer().length);
  protected readonly busy = computed(() => this.thinking() || (!!this.answer() && !this.done()));
  protected readonly copy = computed(
    () => (
      localeSignal(),
      {
        name: t('faqAiName'),
        thinking: t('faqAiThinking'),
        none: t('faqAiNoAnswer'),
        sources: t('faqAiSources'),
        note: t('faqAiNote'),
      }
    ),
  );

  constructor() {
    effect((onCleanup) => {
      const full = this.answer();
      if (this.thinking() || !full) {
        this.shown.set(0);
        return;
      }
      if (prefersReducedMotion()) {
        this.shown.set(full.length);
        return;
      }
      this.shown.set(0);
      const started = performance.now();
      const timer = setInterval(() => {
        const count = revealCount(full.length, performance.now() - started);
        this.shown.set(count);
        if (count >= full.length) clearInterval(timer);
      }, 30);
      onCleanup(() => clearInterval(timer));
    });
  }
}
