import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';

export interface ChartLegendItem {
  id: string;
  label: string;
  /** Any CSS color. Blocks pass the same color as the series so the dot matches the chart. */
  color: string;
  /** Optional figure at the end, for example a total or a share. */
  value?: string;
}

export type ChartLegendPosition = 'top' | 'bottom' | 'right';

/**
 * Legend that drives the chart. Choosing an item hides or shows its series; `hidden` holds the hidden ids.
 * At least one item always stays visible. Set `interactive` to false for a plain key.
 */
@Component({
  selector: 'app-chart-legend',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': '"cl-host cl-host--" + position()' },
  template: `
    <ul class="cl" role="list" [attr.aria-label]="copy().legend">
      @for (item of items(); track item.id) {
        <li>
          @if (interactive()) {
            <button
              type="button"
              class="cl-item ui-motion ui-press"
              [class.is-off]="isHidden(item.id)"
              [attr.aria-pressed]="!isHidden(item.id)"
              (click)="toggle(item.id)"
            >
              <span class="cl-dot" aria-hidden="true" [style.background]="item.color"></span>
              <span class="cl-label">{{ item.label }}</span>
              @if (item.value) {
                <span class="cl-value">{{ item.value }}</span>
              }
            </button>
          } @else {
            <span class="cl-item cl-item--static">
              <span class="cl-dot" aria-hidden="true" [style.background]="item.color"></span>
              <span class="cl-label">{{ item.label }}</span>
              @if (item.value) {
                <span class="cl-value">{{ item.value }}</span>
              }
            </span>
          }
        </li>
      }
    </ul>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .cl { display: flex; flex-wrap: wrap; gap: var(--space-1-5) var(--space-4); margin: 0; padding: 0; list-style: none; }
    :host(.cl-host--right) .cl { flex-direction: column; flex-wrap: nowrap; gap: var(--space-2); }
    :host(.cl-host--top) .cl, :host(.cl-host--bottom) .cl { justify-content: center; }
    .cl-item {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      padding: 2px var(--space-1-5);
      border: 0;
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--ink);
      font: inherit;
      font-size: var(--text-sm);
    }
    button.cl-item { cursor: pointer; }
    button.cl-item:hover { background: var(--surface-track); }
    button.cl-item:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .cl:has(button.cl-item:hover) button.cl-item:not(:hover):not(:focus-visible) { opacity: 0.6; }
    .cl-dot {
      width: 10px;
      height: 10px;
      border-radius: var(--radius-pill);
      transition: transform var(--ui-dur) var(--ease-back-soft), opacity var(--ui-dur) var(--ui-ease);
    }
    .cl-item:hover .cl-dot { transform: scale(1.2); }
    .cl-label { white-space: nowrap; }
    .cl-value { color: var(--muted); font-variant-numeric: tabular-nums; }
    .cl-item.is-off .cl-label { color: var(--muted); text-decoration: line-through; }
    .cl-item.is-off .cl-dot { opacity: 0.35; transform: scale(0.8); }
  `,
})
export class ChartLegendComponent {
  readonly items = input.required<readonly ChartLegendItem[]>();
  readonly position = input<ChartLegendPosition>('bottom');
  readonly interactive = input(true);
  /** Ids of the hidden series. Two-way bindable. */
  readonly hidden = model<readonly string[]>([]);

  protected readonly copy = computed(() => {
    localeSignal();
    return { legend: t('chartLegend') };
  });

  protected isHidden(id: string): boolean {
    return this.hidden().includes(id);
  }

  protected toggle(id: string): void {
    const hidden = this.hidden();
    if (hidden.includes(id)) {
      this.hidden.set(hidden.filter((value) => value !== id));
      return;
    }
    const visibleCount = this.items().filter((item) => !hidden.includes(item.id)).length;
    if (visibleCount <= 1) return;
    this.hidden.set([...hidden, id]);
  }
}
