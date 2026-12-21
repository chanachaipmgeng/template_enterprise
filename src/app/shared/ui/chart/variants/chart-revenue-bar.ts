import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { ThemeService } from '../../../../core/theme.service';
import { chartPalette } from '../../../sf/chart-template';
import { SfChartComponent, type SfChartSeriesConfig } from '../../../sf/sf-chart/sf-chart';
import { ChartCardComponent } from '../chart-card';
import { deltaOf, formatMoney, seriesTotal } from '../chart-model';
import { ChartLegendComponent, type ChartLegendItem } from '../chart-legend';

export interface ChartRevenueRow {
  x: string;
  current: number;
  previous: number;
}

/** Revenue card: headline total, change against the previous period, grouped columns and a legend on the right. */
@Component({
  selector: 'app-chart-revenue-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChartCardComponent, ChartLegendComponent, SfChartComponent],
  template: `
    <app-chart-card
      [title]="title()"
      [subtitle]="subtitle()"
      [value]="total()"
      [delta]="delta()"
      [deltaLabel]="deltaLabel()"
      (action)="action.emit()"
    >
      <!-- The chart is drawn when it scrolls into view, so the draw-in animation is seen. -->
      @defer (on viewport) {
        <div class="rb">
          <app-sf-chart
            class="rb-chart"
            [series]="series()"
            [primaryYAxis]="yAxis()"
            [options]="options"
            height="250px"
            motion="none"
          />
          <app-chart-legend class="rb-legend" position="right" [items]="legend()" [(hidden)]="hidden" />
        </div>
      } @placeholder {
        <div style="height: 250px"></div>
      }
    </app-chart-card>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .rb { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: var(--space-4); }
    .rb-chart { min-width: 0; }
    @media (max-width: 640px) {
      .rb { grid-template-columns: 1fr; }
      .rb-legend { justify-self: center; }
    }
  `,
})
export class ChartRevenueBarComponent {
  private readonly theme = inject(ThemeService);

  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly rows = input.required<readonly ChartRevenueRow[]>();
  readonly currentLabel = input.required<string>();
  readonly previousLabel = input.required<string>();
  /** Text after the change pill, for example "vs last week". */
  readonly deltaLabel = input('');
  readonly unit = input('$');

  readonly action = output<void>();

  protected readonly hidden = signal<readonly string[]>([]);
  protected readonly options = { legend: { visible: false } };

  private readonly palette = computed(() => chartPalette(this.theme.isDark()));
  private readonly currentTotal = computed(() => seriesTotal(this.rows().map((row) => row.current)));
  private readonly previousTotal = computed(() => seriesTotal(this.rows().map((row) => row.previous)));

  protected readonly total = computed(() => formatMoney(this.currentTotal(), this.unit()));
  protected readonly delta = computed(() => deltaOf(this.currentTotal(), this.previousTotal()));
  protected readonly yAxis = computed(() => ({ labelFormat: `${this.unit()}{value}`, minimum: 0 }));

  protected readonly legend = computed<ChartLegendItem[]>(() => [
    { id: 'current', label: this.currentLabel(), color: this.palette()[0]! },
    { id: 'previous', label: this.previousLabel(), color: this.palette()[1]! },
  ]);

  protected readonly series = computed<SfChartSeriesConfig[]>(() => {
    const rows = [...this.rows()];
    const hidden = this.hidden();
    const list: SfChartSeriesConfig[] = [];
    // Hidden series are left out instead of flagged invisible, so the chart redraws cleanly.
    if (!hidden.includes('current')) {
      list.push({ type: 'Column', dataSource: rows, xName: 'x', yName: 'current', name: this.currentLabel(), fill: this.palette()[0] });
    }
    if (!hidden.includes('previous')) {
      list.push({ type: 'Column', dataSource: rows, xName: 'x', yName: 'previous', name: this.previousLabel(), fill: this.palette()[1] });
    }
    return list;
  });
}
