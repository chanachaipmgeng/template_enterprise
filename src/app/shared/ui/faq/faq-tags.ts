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
        class="ft-chip ui-motion ui-press"
        [class.is-on]="selected() === ''"
        [attr.aria-pressed]="selected() === ''"
        (click)="selected.set('')"
      >
        {{ copy().all }}
      </button>
      @for (entry of tags(); track entry.tag) {
        <button
          type="button"
          class="ft-chip ui-motion ui-press"
          [class.is-on]="selected() === entry.tag"
          [attr.aria-pressed]="selected() === entry.tag"
          (click)="pick(entry.tag)"
        >
          {{ entry.tag }}
          @if (showCount()) {
            <span class="ft-count">{{ entry.count }}</span>
          }
        </button>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .ft { display: flex; flex-wrap: wrap; gap: var(--space-2); }
    .ft-chip {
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
      cursor: pointer;
    }
    .ft-chip:hover { border-color: var(--primary-bright); }
    .ft-chip:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .ft-chip.is-on { border-color: var(--primary-bright); background: color-mix(in srgb, var(--primary-bright) 24%, transparent); font-weight: 600; }
    .ft-count { color: var(--muted); font-size: var(--text-xs); font-variant-numeric: tabular-nums; }
    .is-on .ft-count { color: inherit; }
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
