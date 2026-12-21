import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { ThemeService } from '../../../../core/theme.service';
import { chartPalette } from '../../../sf/chart-template';
import { SfChartComponent, type SfChartSeriesConfig } from '../../../sf/sf-chart/sf-chart';
import {
  SF_CHART_PIE_PROVIDERS,
  SF_CHART_STACK_PROVIDERS,
} from '../../../sf/sf-chart/sf-chart.providers';
import { ChartCardComponent } from '../chart-card';
import { ChartLegendComponent, type ChartLegendItem } from '../chart-legend';
import { formatMoney, seriesTotal } from '../chart-model';

export interface ChartExpenseCategory {
  id: string;
  label: string;
  /** One value per entry of `days`. */
  values: readonly number[];
}

/** Daily spending as stacked columns beside a doughnut of the same categories. One legend drives both. */
@Component({
  selector: 'app-chart-expense-split',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChartCardComponent, ChartLegendComponent, SfChartComponent],
  providers: [...SF_CHART_STACK_PROVIDERS, ...SF_CHART_PIE_PROVIDERS],
  template: `
    <app-chart-card [title]="title()" [subtitle]="subtitle()" (action)="action.emit()">
      <!-- The charts are drawn when they scroll into view, so the draw-in animation is seen. -->
      @defer (on viewport) {
        <div class="es">
          <app-sf-chart
            class="es-bars"
            [series]="barSeries()"
            [primaryYAxis]="yAxis()"
            [options]="options"
            height="260px"
            motion="none"
          />
          <div class="es-ring">
            <app-sf-chart class="es-donut" [series]="ringSeries()" [options]="ringOptions" height="220px" motion="none" />
            <div class="es-center" aria-hidden="true">
              <strong class="es-total">{{ total() }}</strong>
              <span class="es-caption">{{ totalLabel() }}</span>
            </div>
          </div>
        </div>
      } @placeholder {
        <div style="height: 260px"></div>
      }
      <app-chart-legend cardFooter position="bottom" [items]="legend()" [(hidden)]="hidden" />
    </app-chart-card>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .es { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); align-items: center; gap: var(--space-4); }
    .es-bars, .es-donut { min-width: 0; }
    .es-ring { position: relative; min-width: 0; }
    .es-center {
      position: absolute;
      inset: 0;
      display: grid;
      place-content: center;
      justify-items: center;
      gap: 2px;
      pointer-events: none;
    }
    .es-total { color: var(--ink); font-size: var(--text-xl); font-weight: 800; font-variant-numeric: tabular-nums; }
    .es-caption { color: var(--muted); font-size: var(--text-sm); }
    @media (max-width: 720px) {
      .es { grid-template-columns: 1fr; }
    }
  `,
})
export class ChartExpenseSplitComponent {
  private readonly theme = inject(ThemeService);

  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly days = input.required<readonly string[]>();
  readonly categories = input.required<readonly ChartExpenseCategory[]>();
  /** Caption under the doughnut total. */
  readonly totalLabel = input('');
  readonly unit = input('$');

  readonly action = output<void>();

  protected readonly hidden = signal<readonly string[]>([]);
  protected readonly options = { legend: { visible: false } };
  protected readonly ringOptions = { legend: { visible: false }, tooltip: { enable: true } };

  private readonly palette = computed(() => chartPalette(this.theme.isDark()));
  private readonly visible = computed(() => this.categories().filter((category) => !this.hidden().includes(category.id)));
  private readonly totals = computed(() =>
    this.categories().map((category) => ({ category, total: seriesTotal(category.values) })),
  );

  protected readonly yAxis = computed(() => ({ labelFormat: `${this.unit()}{value}`, minimum: 0 }));
  protected readonly total = computed(() =>
    formatMoney(
      this.totals()
        .filter((entry) => !this.hidden().includes(entry.category.id))
        .reduce((sum, entry) => sum + entry.total, 0),
      this.unit(),
      0,
    ),
  );

  protected readonly legend = computed<ChartLegendItem[]>(() =>
    this.totals().map((entry, index) => ({
      id: entry.category.id,
      label: entry.category.label,
      color: this.palette()[index % this.palette().length]!,
      value: formatMoney(entry.total, this.unit(), 0),
    })),
  );

  protected readonly barSeries = computed<SfChartSeriesConfig[]>(() => {
    const days = this.days();
    const rows = days.map((day, dayIndex) => {
      const row: Record<string, string | number> = { x: day };
      for (const category of this.categories()) row[category.id] = category.values[dayIndex] ?? 0;
      return row;
    });
    // Hidden series are left out instead of flagged invisible, so the chart redraws cleanly.
    return this.categories()
      .map((category, index) => ({ category, index }))
      .filter(({ category }) => !this.hidden().includes(category.id))
      .map(({ category, index }) => ({
        type: 'StackingColumn' as const,
        dataSource: rows,
        xName: 'x',
        yName: category.id,
        name: category.label,
        fill: this.palette()[index % this.palette().length],
      }));
  });

  protected readonly ringSeries = computed<SfChartSeriesConfig[]>(() => {
    const colors = this.palette();
    const points = this.visible().map((category) => ({
      x: category.label,
      y: seriesTotal(category.values),
      color: colors[this.categories().indexOf(category) % colors.length],
    }));
    return [
      {
        type: 'Doughnut',
        dataSource: points,
        xName: 'x',
        yName: 'y',
        name: this.title(),
        pointColorMapping: 'color',
        innerRadius: '68%',
      },
    ];
  });
}
