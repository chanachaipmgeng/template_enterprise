import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { ThemeService } from '../../../../core/theme.service';
import { chartPalette } from '../../../sf/chart-template';
import { SfChartComponent, type SfChartOptions, type SfChartSeriesConfig } from '../../../sf/sf-chart/sf-chart';
import { SfDropdownComponent } from '../../../sf/sf-dropdown/sf-dropdown';
import { ChartCardComponent } from '../chart-card';
import { ChartLegendComponent, type ChartLegendItem } from '../chart-legend';
import type { ChartOption } from '../chart-model';

/** `x` label, `bars` on the left axis, `line` on the right axis (a percentage by default). */
export interface ChartDualRow {
  x: string;
  bars: number;
  line: number;
}

/** Columns on the left axis and a line on a secondary right axis, with a legend on top and a data-set dropdown. */
@Component({
  selector: 'app-chart-dual-axis',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChartCardComponent, ChartLegendComponent, SfChartComponent, SfDropdownComponent],
  template: `
    <app-chart-card [title]="title()" [subtitle]="subtitle()" (action)="action.emit()">
      <div cardFilters class="da-filter">
        <app-sf-dropdown [data]="filterData()" [value]="selected()" width="150px" (valueChange)="choose($event)" />
      </div>
      <app-chart-legend position="top" [items]="legend()" [(hidden)]="hidden" />
      <!-- The chart is drawn when it scrolls into view, so the draw-in animation is seen. -->
      @defer (on viewport) {
        <app-sf-chart
          [series]="series()"
          [primaryYAxis]="yAxis()"
          [options]="options()"
          height="270px"
          motion="none"
        />
      } @placeholder {
        <div style="height: 270px"></div>
      }
    </app-chart-card>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .da-filter { width: 150px; }
  `,
})
export class ChartDualAxisComponent {
  private readonly theme = inject(ThemeService);

  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly barLabel = input.required<string>();
  readonly lineLabel = input.required<string>();
  readonly filters = input.required<readonly ChartOption[]>();
  readonly rows = input.required<Readonly<Record<string, readonly ChartDualRow[]>>>();
  /** Unit after the right axis labels. */
  readonly lineUnit = input('%');
  readonly lineMax = input(100);

  readonly action = output<void>();
  readonly filterChange = output<string>();

  protected readonly hidden = signal<readonly string[]>([]);
  protected readonly choice = signal<string | null>(null);

  private readonly palette = computed(() => chartPalette(this.theme.isDark()));

  protected readonly selected = computed(() => this.choice() ?? this.filters()[0]?.id ?? '');
  protected readonly filterData = computed(() => this.filters().map((item) => ({ id: item.id, text: item.label })));
  protected readonly yAxis = computed(() => ({ minimum: 0 }));

  protected readonly options = computed<SfChartOptions>(() => ({
    legend: { visible: false },
    axes: [
      {
        name: 'line',
        opposedPosition: true,
        minimum: 0,
        maximum: this.lineMax(),
        interval: this.lineMax() / 4,
        labelFormat: `{value}${this.lineUnit()}`,
        majorGridLines: { width: 0 },
      },
    ],
  }));

  protected readonly legend = computed<ChartLegendItem[]>(() => [
    { id: 'bars', label: this.barLabel(), color: this.palette()[0]! },
    { id: 'line', label: this.lineLabel(), color: this.palette()[2]! },
  ]);

  protected readonly series = computed<SfChartSeriesConfig[]>(() => {
    const rows = [...(this.rows()[this.selected()] ?? [])];
    const hidden = this.hidden();
    const list: SfChartSeriesConfig[] = [];
    // Hidden series are left out instead of flagged invisible, so the chart redraws cleanly.
    if (!hidden.includes('bars')) {
      list.push({
        type: 'Column',
        dataSource: rows,
        xName: 'x',
        yName: 'bars',
        name: this.barLabel(),
        fill: this.palette()[0],
      });
    }
    if (!hidden.includes('line')) {
      list.push({
        type: 'Spline',
        dataSource: rows,
        xName: 'x',
        yName: 'line',
        name: this.lineLabel(),
        fill: this.palette()[2],
        yAxisName: 'line',
      });
    }
    return list;
  });

  protected choose(id: string): void {
    if (id === this.selected()) return;
    this.choice.set(id);
    this.filterChange.emit(id);
  }
}
