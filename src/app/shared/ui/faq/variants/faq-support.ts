import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SfButtonComponent } from '../../../sf/sf-button/sf-button';
import { ListGlyphComponent } from '../../list/list-glyph';
import { FaqListComponent, type FaqVote } from '../faq-list';
import type { FaqItem } from '../faq-model';
import { SAMPLE_FAQ } from '../faq-samples';

/**
 * FAQ that ends with a way out. Each answer asks "was this helpful?" (the vote goes out through `voted`), and below
 * the list a "still need help?" card sends `contactRequested`, so the page can open its own contact form or modal.
 */
@Component({
  selector: 'app-faq-support',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FaqListComponent, SfButtonComponent, ListGlyphComponent],
  template: `
    <section class="fp" [attr.aria-label]="title()">
      <header class="fp-head">
        <h2 class="fp-title">{{ title() }}</h2>
        @if (lead()) {
          <p class="fp-lead">{{ lead() }}</p>
        }
      </header>
      <app-faq-list [items]="items()" [(openIds)]="openIds" [votable]="true" (voted)="voted.emit($event)" />
      <aside class="fp-card ui-panel ui-rise" style="--i: 1" [attr.aria-label]="copy().title">
        <span class="fp-icon" aria-hidden="true"><app-list-glyph name="chat" /></span>
        <div class="fp-copy">
          <strong>{{ copy().title }}</strong>
          <span>{{ copy().lead }}</span>
        </div>
        <app-sf-button [content]="copy().button" variant="primary" [stateMotion]="true" (clicked)="contactRequested.emit()" />
      </aside>
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .fp { display: grid; gap: var(--space-4); max-width: 48rem; margin-inline: auto; }
    .fp-head { display: grid; gap: var(--space-1); }
    .fp-title { margin: 0; font-size: var(--text-2xl, var(--text-xl)); }
    .fp-lead { margin: 0; color: var(--muted); }
    .fp-card { --panel-pad: var(--space-4); display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
    .fp-icon {
      display: inline-grid;
      place-items: center;
      width: 44px;
      height: 44px;
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--primary-bright) 16%, transparent);
      color: var(--primary-bright);
      font-size: var(--text-xl);
    }
    .fp-copy { display: grid; flex: 1; min-width: 12rem; gap: var(--space-0-5); }
    .fp-copy span { color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class FaqSupportComponent {
  readonly items = input<readonly FaqItem[]>(SAMPLE_FAQ.slice(3, 9));
  readonly title = input('คำถามเกี่ยวกับบริการ');
  readonly lead = input('อ่านคำตอบ แล้วบอกเราว่าช่วยได้หรือไม่ ถ้ายังไม่ชัดเจน ติดต่อทีมช่วยเหลือได้เลย');
  /** One vote on one answer. Each question takes a single vote. */
  readonly voted = output<FaqVote>();
  readonly contactRequested = output<void>();

  protected readonly openIds = signal<readonly string[]>([]);
  protected readonly copy = computed(
    () => (localeSignal(), { title: t('faqSupportTitle'), lead: t('faqSupportLead'), button: t('faqSupportButton') }),
  );
}
