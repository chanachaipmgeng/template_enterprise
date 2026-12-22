import { ChangeDetectionStrategy, Component, computed, effect, input, output, signal, untracked } from '@angular/core';
import { FaqListComponent } from '../faq-list';
import { filterFaq, tagCounts, type FaqItem } from '../faq-model';
import { SAMPLE_FAQ } from '../faq-samples';
import { FaqSearchComponent } from '../faq-search';
import { FaqTagsComponent } from '../faq-tags';

/**
 * FAQ with a search box and tag chips. Typing and tags narrow the list together; the words you typed are marked in
 * the questions and answers, the count is announced, and with no match the list shows an empty note. Several answers can stay open.
 */
@Component({
  selector: 'app-faq-search-tags',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FaqSearchComponent, FaqTagsComponent, FaqListComponent],
  template: `
    <section class="fst" [attr.aria-label]="title()">
      <header class="fst-head">
        <h2 class="fst-title">{{ title() }}</h2>
        @if (lead()) {
          <p class="fst-lead">{{ lead() }}</p>
        }
      </header>
      <div class="fst-tools ui-panel">
        <app-faq-search [(value)]="query" [resultCount]="results().length" />
        <app-faq-tags [tags]="tags()" [(selected)]="tag" />
      </div>
      <app-faq-list [items]="results()" [(openIds)]="openIds" [multi]="true" [query]="query()" />
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .fst { display: grid; gap: var(--space-4); max-width: 52rem; margin-inline: auto; }
    .fst-head { display: grid; gap: var(--space-1); text-align: center; }
    .fst-title { margin: 0; font-size: var(--text-2xl, var(--text-xl)); }
    .fst-lead { margin: 0; color: var(--muted); }
    .fst-tools { display: grid; gap: var(--space-3); }
  `,
})
export class FaqSearchTagsComponent {
  readonly items = input<readonly FaqItem[]>(SAMPLE_FAQ);
  readonly title = input('ค้นหาคำตอบ');
  readonly lead = input('พิมพ์คำสำคัญหรือเลือกแท็กเพื่อหาคำถามที่ตรงกับคุณ');
  /** The search text or tag changed. Sent with the number of questions that now match. */
  readonly filtered = output<{ query: string; tag: string; count: number }>();

  protected readonly query = signal('');
  protected readonly tag = signal('');
  protected readonly openIds = signal<readonly string[]>([]);
  protected readonly tags = computed(() => tagCounts(this.items(), 8));
  protected readonly results = computed(() => filterFaq(this.items(), { query: this.query(), tag: this.tag() }));

  private skipFirst = true;

  constructor() {
    effect(() => {
      const payload = { query: this.query(), tag: this.tag(), count: this.results().length };
      if (this.skipFirst) {
        this.skipFirst = false;
        return;
      }
      untracked(() => this.filtered.emit(payload));
    });
  }
}
