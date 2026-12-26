import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import type { FaqTagCount } from './faq-model';

/**
 * Tags of an FAQ as pressable chips with a count. The first chip means "all" (empty `selected`).
 * Pressing the chosen tag again goes back to all. The chosen chip is drawn filled and carries `aria-pressed`.
 */
@Component({
  selector: 'app-faq-tags',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ft" role="group" [attr.aria-label]="label() || copy().label">
      <button
        type="button"
        class="ui-chip ui-press ft-chip"
        [class.is-active]="selected() === ''"
        [class.is-on]="selected() === ''"
        [attr.aria-pressed]="selected() === ''"
        (click)="selected.set('')"
      >
        {{ copy().all }}
      </button>
      @for (entry of tags(); track entry.tag) {
        <button
          type="button"
          class="ui-chip ui-press ft-chip"
          [class.is-active]="selected() === entry.tag"
          [class.is-on]="selected() === entry.tag"
          [attr.aria-pressed]="selected() === entry.tag"
          (click)="pick(entry.tag)"
        >
          {{ entry.tag }}
          @if (showCount()) {
            <span class="tabular-nums ft-count">{{ entry.count }}</span>
          }
        </button>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .ft { display: flex; flex-wrap: wrap; gap: var(--space-2); }
    .ft-count { color: var(--muted); font-size: var(--text-xs); }
    .is-active .ft-count { color: inherit; }
  `,
})
export class FaqTagsComponent {
  readonly tags = input.required<readonly FaqTagCount[]>();
  /** The chosen tag. An empty string means all. */
  readonly selected = model('');
  readonly showCount = input(true);
  readonly label = input('');

  protected readonly copy = computed(() => (localeSignal(), { all: t('faqAllTags'), label: t('faqTagsLabel') }));

  protected pick(tag: string): void {
    this.selected.set(this.selected() === tag ? '' : tag);
  }
}
