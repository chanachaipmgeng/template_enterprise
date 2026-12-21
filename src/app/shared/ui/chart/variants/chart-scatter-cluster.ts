import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { ThemeService } from '../../../../core/theme.service';
import { chartPalette } from '../../../sf/chart-template';
import { SfChartComponent, type SfChartSeriesConfig } from '../../../sf/sf-chart/sf-chart';
import { SF_CHART_SCATTER_PROVIDERS } from '../../../sf/sf-chart/sf-chart.providers';
import { ChartCardComponent } from '../chart-card';
import { ChartLegendComponent, type ChartLegendItem } from '../chart-legend';

export interface ChartCluster {
  id: string;
  label: string;
  points: readonly { x: number; y: number }[];
}

/** Scatter plot with one color per group. The legend on the right shows the point count and hides groups. */
@Component({
  selector: 'app-chart-scatter-cluster',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChartCardComponent, ChartLegendComponent, SfChartComponent],
  providers: SF_CHART_SCATTER_PROVIDERS,
  template: `
    <app-chart-card [title]="title()" [subtitle]="subtitle()" (action)="action.emit()">
      <!-- The chart is drawn when it scrolls into view, so the draw-in animation is seen. -->
      @defer (on viewport) {
        <div class="sc">
          <app-sf-chart
            class="sc-chart"
            [series]="series()"
            [primaryXAxis]="xAxis()"
            [primaryYAxis]="yAxis()"
            [options]="options"
            height="290px"
            motion="none"
          />
          <app-chart-legend class="sc-legend" position="right" [items]="legend()" [(hidden)]="hidden" />
        </div>
      } @placeholder {
        <div style="height: 290px"></div>
      }
    </app-chart-card>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .sc { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: var(--space-4); }
    .sc-chart { min-width: 0; }
    @media (max-width: 640px) {
      .sc { grid-template-columns: 1fr; }
      .sc-legend { justify-self: center; }
    }
  `,
})
export class ChartScatterClusterComponent {
  private readonly theme = inject(ThemeService);

  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly clusters = input.required<readonly ChartCluster[]>();
  readonly xTitle = input('');
  readonly yTitle = input('');

  readonly action = output<void>();

  protected readonly hidden = signal<readonly string[]>([]);
  protected readonly options = { legend: { visible: false } };

  private readonly palette = computed(() => chartPalette(this.theme.isDark()));

  protected readonly xAxis = computed(() => ({ valueType: 'Double' as const, title: this.xTitle() }));
  protected readonly yAxis = computed(() => ({ valueType: 'Double' as const, title: this.yTitle() }));

  protected readonly legend = computed<ChartLegendItem[]>(() =>
    this.clusters().map((cluster, index) => ({
      id: cluster.id,
      label: cluster.label,
      color: this.palette()[index % this.palette().length]!,
      value: String(cluster.points.length),
    })),
  );

  protected readonly series = computed<SfChartSeriesConfig[]>(() =>
    // Hidden series are left out instead of flagged invisible, so the chart redraws cleanly.
    this.clusters()
      .map((cluster, index) => ({ cluster, color: this.palette()[index % this.palette().length]! }))
      .filter(({ cluster }) => !this.hidden().includes(cluster.id))
      .map(({ cluster, color }) => ({
        type: 'Scatter' as const,
        dataSource: [...cluster.points],
        xName: 'x',
        yName: 'y',
        name: cluster.label,
        fill: color,
        opacity: 0.8,
        marker: { visible: true, width: 11, height: 11, shape: 'Circle', fill: color },
      })),
  );
}
