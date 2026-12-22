import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, inject, input, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { prefersReducedMotion } from '../../../motion/count-up';
import { ListGlyphComponent } from '../../list/list-glyph';
import { FaqAiAnswerComponent } from '../faq-ai-answer';
import { FaqListComponent } from '../faq-list';
import { rankFaq, type FaqItem } from '../faq-model';
import { SAMPLE_FAQ, SAMPLE_FAQ_PROMPTS } from '../faq-samples';

export interface FaqAsked {
  question: string;
  /** Number of FAQ entries the answer was built from. 0 means nothing matched. */
  matched: number;
}

/**
 * "Ask the AI" over the FAQ. A person types a question in their own words (or picks an idea chip); after a short
 * "looking for an answer" beat the best matching answer types out, with the questions it came from as sources.
 * Picking a source opens that question in the full list below. Matching runs locally on letter pairs, so no service is called.
 */
@Component({
  selector: 'app-faq-ai-ask',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent, FaqAiAnswerComponent, FaqListComponent],
  template: `
    <section class="fq" [attr.aria-label]="title()">
      <div class="fq-hero ui-panel">
        <span class="fq-badge" aria-hidden="true"><app-list-glyph name="sparkle" [filled]="true" /></span>
        <h2 class="fq-title">{{ title() }}</h2>
        @if (lead()) {
          <p class="fq-lead">{{ lead() }}</p>
        }
        <form class="fq-form" (submit)="$event.preventDefault(); ask(draft())">
          <label class="fq-box">
            <span class="ui-visually-hidden">{{ copy().label }}</span>
            <input
              class="fq-input"
              type="text"
              autocomplete="off"
              [placeholder]="copy().placeholder"
              [value]="draft()"
              [disabled]="thinking()"
              (input)="draft.set($any($event.target).value)"
            />
          </label>
          <button type="submit" class="e-btn e-primary fq-send ui-motion ui-press" [disabled]="thinking() || !draft().trim()">
            {{ copy().send }}
          </button>
        </form>
        <div class="fq-ideas" role="group" [attr.aria-label]="copy().ideas">
          <span class="fq-ideas-label">{{ copy().ideas }}</span>
          @for (idea of prompts(); track idea) {
            <button type="button" class="fq-idea ui-motion ui-press" [disabled]="thinking()" (click)="ask(idea)">{{ idea }}</button>
          }
        </div>
      </div>

      @if (question()) {
        <app-faq-ai-answer
          [question]="question()"
          [answer]="answer()"
          [sources]="sources()"
          [thinking]="thinking()"
          (sourceOpened)="openSource($event)"
        />
      }

      <app-faq-list [items]="items()" [(openIds)]="openIds" [multi]="true" />
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .fq { display: grid; gap: var(--space-4); max-width: 52rem; margin-inline: auto; }
    .fq-hero { --panel-pad: var(--space-6); display: grid; justify-items: center; gap: var(--space-2-5); text-align: center; }
    .fq-badge {
      display: inline-grid;
      place-items: center;
      width: 44px;
      height: 44px;
      border-radius: var(--radius-pill);
      background: linear-gradient(135deg, var(--primary-bright), color-mix(in srgb, var(--primary-bright) 40%, var(--ink)));
      color: var(--on-primary);
      font-size: var(--text-xl);
    }
    .fq-title { margin: 0; font-size: var(--text-2xl, var(--text-xl)); }
    .fq-lead { margin: 0; color: var(--muted); }
    .fq-form { display: flex; gap: var(--space-2); width: 100%; margin-top: var(--space-1); }
    .fq-box {
      flex: 1;
      min-width: 0;
      display: flex;
      align-items: center;
      padding: 0 var(--space-4);
      min-height: 48px;
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-pill);
      background: var(--surface-glass);
      transition: border-color var(--ui-dur) var(--ui-ease), box-shadow var(--ui-dur) var(--ui-ease);
    }
    .fq-box:focus-within { border-color: var(--primary-bright); box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary-bright) 22%, transparent); }
    .fq-input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; color: var(--ink); font: inherit; }
    .fq-input::placeholder { color: var(--muted); }
    .fq-send { min-height: 48px; padding-inline: var(--space-5); border-radius: var(--radius-pill); }
    .fq-ideas { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: var(--space-2); }
    .fq-ideas-label { color: var(--muted); font-size: var(--text-sm); }
    .fq-idea {
      padding: var(--space-1-5) var(--space-3);
      border: 1px solid var(--line);
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--ink);
      font: inherit;
      font-size: var(--text-sm);
      cursor: pointer;
    }
    .fq-idea:hover:not(:disabled) { border-color: var(--primary-bright); background: color-mix(in srgb, var(--primary-bright) 10%, transparent); }
    .fq-idea:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .fq-idea:disabled { opacity: 0.5; cursor: default; }
    @media (max-width: 520px) {
      .fq-form { flex-direction: column; }
    }
  `,
})
export class FaqAiAskComponent {
  readonly items = input<readonly FaqItem[]>(SAMPLE_FAQ);
  readonly prompts = input<readonly string[]>(SAMPLE_FAQ_PROMPTS);
  readonly title = input('ถามผู้ช่วย AI');
  readonly lead = input('พิมพ์คำถามด้วยภาษาของคุณ ผู้ช่วยจะค้นจากคำถามที่พบบ่อยให้');
  readonly asked = output<FaqAsked>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private timer: ReturnType<typeof setTimeout> | undefined;

  protected readonly draft = signal('');
  protected readonly question = signal('');
  protected readonly thinking = signal(false);
  protected readonly ranked = signal<readonly { item: FaqItem; score: number }[]>([]);
  protected readonly openIds = signal<readonly string[]>([]);

  protected readonly answer = computed(() => this.ranked()[0]?.item.answer ?? '');
  protected readonly sources = computed(() => this.ranked().map((entry) => entry.item));
  protected readonly copy = computed(
    () => (
      localeSignal(),
      {
        label: t('faqAskLabel'),
        placeholder: t('faqAskPlaceholder'),
        send: t('faqAskSend'),
        ideas: t('faqAiTry'),
      }
    ),
  );

  constructor() {
    this.destroyRef.onDestroy(() => clearTimeout(this.timer));
  }

  protected ask(raw: string): void {
    const question = raw.trim();
    if (!question || this.thinking()) return;
    this.draft.set(question);
    this.question.set(question);
    this.ranked.set([]);
    this.thinking.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(
      () => {
        const found = rankFaq(this.items(), question, 3);
        this.ranked.set(found);
        this.thinking.set(false);
        this.asked.emit({ question, matched: found.length });
      },
      prefersReducedMotion() ? 0 : 750,
    );
  }

  protected openSource(item: FaqItem): void {
    this.openIds.update((open) => (open.includes(item.id) ? open : [...open, item.id]));
    queueMicrotask(() => {
      const index = this.items().findIndex((entry) => entry.id === item.id);
      const target = this.host.nativeElement.querySelectorAll<HTMLElement>('.fi-button')[index];
      target?.scrollIntoView({ block: 'center', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      target?.focus({ preventScroll: true });
    });
  }
}
