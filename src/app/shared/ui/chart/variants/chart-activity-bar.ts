import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { ThemeService } from '../../../../core/theme.service';
import { chartPalette } from '../../../sf/chart-template';
import { SfChartComponent, type SfChartSeriesConfig } from '../../../sf/sf-chart/sf-chart';
import { SF_CHART_STACK_PROVIDERS } from '../../../sf/sf-chart/sf-chart.providers';
import { SfDropdownComponent } from '../../../sf/sf-dropdown/sf-dropdown';
import { ChartCardComponent } from '../chart-card';
import { ChartLegendComponent, type ChartLegendItem } from '../chart-legend';
import type { ChartOption } from '../chart-model';

/** One x value with a number per category id, for example `{ x: 'Mon', open: 4, done: 9 }`. */
export type ChartActivityRow = { x: string } & Record<string, string | number>;

/** Stacked columns with a dropdown that swaps the data set and a toggling legend at the bottom. */
@Component({
  selector: 'app-chart-activity-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChartCardComponent, ChartLegendComponent, SfChartComponent, SfDropdownComponent],
  providers: SF_CHART_STACK_PROVIDERS,
  template: `
    <app-chart-card [title]="title()" [subtitle]="subtitle()" (action)="action.emit()">
      <div cardFilters class="ab-filter">
        <app-sf-dropdown [data]="filterData()" [value]="selected()" width="150px" (valueChange)="choose($event)" />
      </div>
      <!-- The chart is drawn when it scrolls into view, so the draw-in animation is seen. -->
      @defer (on viewport) {
        <app-sf-chart
          [series]="series()"
          [primaryYAxis]="yAxis"
          [options]="options"
          height="260px"
          motion="none"
        />
      } @placeholder {
        <div style="height: 260px"></div>
      }
      <app-chart-legend cardFooter position="bottom" [items]="legend()" [(hidden)]="hidden" />
    </app-chart-card>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .ab-filter { width: 150px; }
  `,
})
export class ChartActivityBarComponent {
  private readonly theme = inject(ThemeService);

  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly categories = input.required<readonly ChartOption[]>();
  /** The options of the dropdown. */
  readonly filters = input.required<readonly ChartOption[]>();
  /** Rows per filter id. */
  readonly rows = input.required<Readonly<Record<string, readonly ChartActivityRow[]>>>();

  readonly action = output<void>();
  readonly filterChange = output<string>();

  protected readonly hidden = signal<readonly string[]>([]);
  protected readonly choice = signal<string | null>(null);
  protected readonly options = { legend: { visible: false } };
  protected readonly yAxis = { minimum: 0 };

  private readonly palette = computed(() => chartPalette(this.theme.isDark()));

  protected readonly selected = computed(() => this.choice() ?? this.filters()[0]?.id ?? '');
  protected readonly filterData = computed(() => this.filters().map((item) => ({ id: item.id, text: item.label })));

  protected readonly legend = computed<ChartLegendItem[]>(() =>
    this.categories().map((category, index) => ({
      id: category.id,
      label: category.label,
      color: this.palette()[index % this.palette().length]!,
    })),
  );

  protected readonly series = computed<SfChartSeriesConfig[]>(() => {
    const rows = [...(this.rows()[this.selected()] ?? [])];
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

  protected choose(id: string): void {
    if (id === this.selected()) return;
    this.choice.set(id);
    this.filterChange.emit(id);
  }
}
