import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { nextFocusIndex } from '../../modal/modal-model';
import { FaqListComponent } from '../faq-list';
import { categoryCounts, filterFaq, type FaqItem } from '../faq-model';
import { SAMPLE_FAQ } from '../faq-samples';

/**
 * FAQ with the categories down the side (a strip across the top on a phone). Picking a category swaps the questions;
 * the list rises in again for the new category. The categories are a tablist, so the arrow keys move between them.
 */
@Component({
  selector: 'app-faq-categories',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FaqListComponent],
  template: `
    <section class="fc" [attr.aria-label]="title()">
      <header class="fc-head">
        <h2 class="fc-title">{{ title() }}</h2>
        @if (lead()) {
          <p class="fc-lead">{{ lead() }}</p>
        }
      </header>
      <div class="fc-body">
        <div class="fc-nav ui-panel" role="tablist" aria-orientation="vertical" [attr.aria-label]="copy().label">
          @for (entry of categories(); track entry.category) {
            <button
              type="button"
              role="tab"
              class="fc-tab ui-motion ui-press"
              [id]="tabId(entry.category)"
              [class.is-on]="active() === entry.category"
              [attr.aria-selected]="active() === entry.category"
              [attr.aria-controls]="panelId"
              [attr.tabindex]="active() === entry.category ? 0 : -1"
              (click)="choose(entry.category)"
              (keydown)="onKeydown($event)"
            >
              <span class="fc-name">{{ entry.category }}</span>
              <span class="fc-count">{{ entry.count }}</span>
            </button>
          }
        </div>
        <div class="fc-panel" role="tabpanel" [id]="panelId" [attr.aria-labelledby]="tabId(active())">
          @for (key of [active()]; track key) {
            <app-faq-list [items]="visible()" [(openIds)]="openIds" />
          }
        </div>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .fc { display: grid; gap: var(--space-4); }
    .fc-head { display: grid; gap: var(--space-1); }
    .fc-title { margin: 0; font-size: var(--text-2xl, var(--text-xl)); }
    .fc-lead { margin: 0; color: var(--muted); }
    .fc-body { display: grid; gap: var(--space-4); align-items: start; min-width: 0; }
    .fc-nav { --panel-pad: var(--space-2); display: flex; gap: var(--space-1); overflow-x: auto; }
    .fc-tab {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
      flex: none;
      padding: var(--space-2-5) var(--space-3);
      border: 0;
      border-radius: var(--radius-md);
      background: transparent;
      color: var(--ink);
      font: inherit;
      text-align: start;
      white-space: nowrap;
      cursor: pointer;
    }
    .fc-tab:hover { background: color-mix(in srgb, var(--primary-bright) 8%, transparent); }
    .fc-tab:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: -2px; }
    .fc-tab.is-on { background: color-mix(in srgb, var(--primary-bright) 20%, transparent); font-weight: 700; box-shadow: inset 3px 0 0 var(--primary-bright); }
    .fc-count { color: var(--muted); font-size: var(--text-sm); font-variant-numeric: tabular-nums; }
    .fc-panel { min-width: 0; }
    @media (min-width: 760px) {
      .fc-body { grid-template-columns: 15rem minmax(0, 1fr); }
      .fc-nav { flex-direction: column; overflow: visible; position: sticky; top: var(--space-4); }
      .fc-tab { white-space: normal; }
    }
  `,
})
export class FaqCategoriesComponent {
  readonly items = input<readonly FaqItem[]>(SAMPLE_FAQ);
  readonly title = input('หมวดคำถาม');
  readonly lead = input('เลือกหมวดทางซ้ายเพื่อดูเฉพาะเรื่องที่สนใจ');

  private static nextId = 1;
  protected readonly panelId = `fc-panel-${FaqCategoriesComponent.nextId++}`;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly categories = computed(() => categoryCounts(this.items()));
  private readonly chosen = signal('');
  /** The chosen category, or the first one until the person picks. */
  protected readonly active = computed(() => this.chosen() || this.categories()[0]?.category || '');
  protected readonly visible = computed(() => filterFaq(this.items(), { category: this.active() }));
  protected readonly openIds = signal<readonly string[]>([]);
  protected readonly copy = computed(() => (localeSignal(), { label: t('faqCategoriesLabel') }));

  protected tabId(category: string): string {
    return `${this.panelId}-tab-${this.categories().findIndex((entry) => entry.category === category)}`;
  }

  protected choose(category: string): void {
    if (category === this.active()) return;
    this.chosen.set(category);
    this.openIds.set([]);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const list = this.categories();
    const current = list.findIndex((entry) => entry.category === this.active());
    const next = nextFocusIndex(current, list.length, event.key);
    if (next < 0 || next === current) return;
    event.preventDefault();
    this.choose(list[next].category);
    queueMicrotask(() => this.host.nativeElement.querySelectorAll<HTMLButtonElement>('.fc-tab')[next]?.focus());
  }
}
