import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, model, output } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { ListGlyphComponent } from '../list/list-glyph';
import { nextFocusIndex } from '../modal/modal-model';
import { FaqItemComponent } from './faq-item';
import { toggleOpenId, type FaqItem } from './faq-model';

export interface FaqVote {
  id: string;
  helpful: boolean;
}

/**
 * The accordion of an FAQ: one `app-faq-item` per question. `openIds` says which answers are open, and `multi`
 * lets several stay open (otherwise opening one closes the rest). Up, Down, Home and End move between questions.
 * Rows rise in one after another and the ones a filter removes shrink away. With no items it shows an empty note.
 */
@Component({
  selector: 'app-faq-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FaqItemComponent, ListGlyphComponent],
  host: { '(keydown)': 'onKeydown($event)' },
  template: `
    <div class="fl" [class.is-columns]="columns() === 2">
      @for (item of items(); track item.id; let i = $index) {
        <div class="fl-row ui-rise" [style.--i]="i" animate.leave="ui-leave">
          <app-faq-item
            [question]="item.question"
            [answer]="item.answer"
            [query]="query()"
            [index]="numbered() ? i + 1 : 0"
            [votable]="votable()"
            [open]="isOpen(item.id)"
            (openChange)="setOpen(item.id)"
            (voted)="voted.emit({ id: item.id, helpful: $event })"
          />
        </div>
      } @empty {
        <div class="fl-empty ui-fade" role="status">
          <span class="fl-empty-icon" aria-hidden="true"><app-list-glyph name="help" /></span>
          <strong>{{ copy().empty }}</strong>
          <span class="fl-empty-hint">{{ copy().hint }}</span>
        </div>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .fl { display: grid; gap: var(--space-2-5); align-items: start; min-width: 0; }
    .fl-row { min-width: 0; }
    @media (min-width: 900px) {
      .fl.is-columns { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    .fl-empty {
      display: grid;
      justify-items: center;
      gap: var(--space-1-5);
      padding: var(--space-8) var(--space-4);
      grid-column: 1 / -1;
      text-align: center;
      color: var(--muted);
    }
    .fl-empty strong { color: var(--ink); }
    .fl-empty-icon { display: inline-grid; place-items: center; width: 44px; height: 44px; border-radius: var(--radius-pill); background: color-mix(in srgb, var(--primary-bright) 14%, transparent); color: var(--primary-bright); font-size: var(--text-xl); }
    .fl-empty-hint { font-size: var(--text-sm); }
  `,
})
export class FaqListComponent {
  readonly items = input.required<readonly FaqItem[]>();
  /** Ids of the open answers. */
  readonly openIds = model<readonly string[]>([]);
  readonly multi = input(false);
  /** Words to mark in questions and answers. */
  readonly query = input('');
  readonly numbered = input(false);
  /** Adds "was this helpful" under each answer. */
  readonly votable = input(false);
  /** 2 puts the questions in two columns on wide screens. */
  readonly columns = input<1 | 2>(1);
  readonly voted = output<FaqVote>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly copy = computed(() => (localeSignal(), { empty: t('faqEmpty'), hint: t('faqEmptyHint') }));

  protected isOpen(id: string): boolean {
    return this.openIds().includes(id);
  }

  protected setOpen(id: string): void {
    this.openIds.set(toggleOpenId(this.openIds(), id, this.multi()));
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const buttons = [...this.host.nativeElement.querySelectorAll<HTMLButtonElement>('.fi-button')];
    const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (current < 0) return;
    event.preventDefault();
    buttons[nextFocusIndex(current, buttons.length, event.key)]?.focus();
  }
}
