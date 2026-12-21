import { ChangeDetectionStrategy, Component, afterNextRender, input, signal } from '@angular/core';

export interface RatingBarRow {
  label: string;
  value: number;
  /** Value that fills the whole bar. Defaults to the component `max`. */
  max?: number;
  /** Text at the end of the row. Defaults to the value. */
  text?: string;
}

export type RatingBarsLayout = 'inline' | 'stacked';

/**
 * Horizontal bars for a rating breakdown (`inline`, label then bar then value) or for score categories
 * (`stacked`, label and value above the bar). Bars grow from zero once on first render, staggered by row.
 */
@Component({
  selector: 'app-rating-bars',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': '"rb-host rb-host--" + layout()' },
  template: `
    <ul class="rb" role="list">
      @for (row of rows(); track row.label; let i = $index) {
        <li class="rb-row" [style.--i]="i">
          <span class="rb-label">{{ row.label }}</span>
          <span
            class="rb-bar"
            role="meter"
            aria-valuemin="0"
            [attr.aria-valuemax]="row.max ?? max()"
            [attr.aria-valuenow]="row.value"
            [attr.aria-valuetext]="row.text ?? row.value"
            [attr.aria-label]="row.label"
          >
            <span class="rb-fill" [style.width.%]="ready() ? percent(row) : 0"></span>
          </span>
          <span class="rb-value">{{ row.text ?? row.value }}</span>
        </li>
      }
    </ul>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .rb { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }
    .rb-row { display: grid; align-items: center; gap: var(--space-3); }
    .rb-label { color: var(--muted); font-size: var(--text-sm); }
    .rb-value { color: var(--ink); font-size: var(--text-sm); font-weight: 600; font-variant-numeric: tabular-nums; text-align: end; }
    .rb-bar {
      display: block;
      height: 8px;
      overflow: hidden;
      border-radius: var(--radius-pill);
      background: var(--surface-track);
    }
    .rb-fill {
      display: block;
      height: 100%;
      border-radius: inherit;
      background: linear-gradient(90deg, color-mix(in srgb, var(--amber) 80%, var(--coral)), var(--amber));
      transition: width calc(var(--ui-dur) * 3) var(--ease-out-expo) calc(var(--ui-dur) * 0.25 * var(--i, 0));
    }

    :host(.rb-host--inline) .rb-row { grid-template-columns: 3.2em minmax(0, 1fr) 3em; }
    :host(.rb-host--inline) .rb-label { white-space: nowrap; }

    :host(.rb-host--stacked) .rb-row { grid-template-columns: minmax(0, 1fr) auto; row-gap: var(--space-1-5); }
    :host(.rb-host--stacked) .rb-label { color: var(--ink); font-size: var(--text-md); }
    :host(.rb-host--stacked) .rb-bar { grid-column: 1 / -1; grid-row: 2; }
  `,
})
export class RatingBarsComponent {
  readonly rows = input.required<readonly RatingBarRow[]>();
  readonly max = input(5);
  readonly layout = input<RatingBarsLayout>('inline');

  protected readonly ready = signal(false);

  constructor() {
    afterNextRender(() => requestAnimationFrame(() => this.ready.set(true)));
  }

  protected percent(row: RatingBarRow): number {
    const max = row.max ?? this.max();
    return max > 0 ? Math.min(100, Math.max(0, (row.value / max) * 100)) : 0;
  }
}
