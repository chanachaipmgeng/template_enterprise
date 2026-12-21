import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { ThemeService } from '../../../../core/theme.service';
import { chartPalette } from '../../../sf/chart-template';
import { SfChartComponent, type SfChartSeriesConfig } from '../../../sf/sf-chart/sf-chart';
import { ChartCardComponent } from '../chart-card';
import { ChartLegendComponent, type ChartLegendItem } from '../chart-legend';

export interface ChartMetric {
  id: string;
  label: string;
  /** One value per label. */
  values: readonly number[];
}

let nextGradient = 0;

/**
 * Smooth areas with a fading gradient under a solid line. The gradients are drawn into a small hidden SVG
 * from the theme palette, and the series points at them with `url(#id)`.
 */
@Component({
  selector: 'app-chart-area-gradient',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChartCardComponent, ChartLegendComponent, SfChartComponent],
  template: `
    <svg class="ag-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        @for (gradient of gradients(); track gradient.id) {
          <linearGradient [attr.id]="gradient.id" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" [attr.stop-color]="gradient.color" stop-opacity="0.5" />
            <stop offset="1" [attr.stop-color]="gradient.color" stop-opacity="0.02" />
          </linearGradient>
        }
      </defs>
    </svg>
    <app-chart-card [title]="title()" [subtitle]="subtitle()" (action)="action.emit()">
      <app-chart-legend position="top" [items]="legend()" [(hidden)]="hidden" />
      <!-- The chart is drawn when it scrolls into view, so the draw-in animation is seen. -->
      @defer (on viewport) {
        <app-sf-chart [series]="series()" [primaryYAxis]="yAxis" [options]="options" height="270px" motion="none" />
      } @placeholder {
        <div style="height: 270px"></div>
      }
    </app-chart-card>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .ag-defs { position: absolute; width: 0; height: 0; overflow: hidden; }
  `,
})
export class ChartAreaGradientComponent {
  private readonly theme = inject(ThemeService);
  private readonly key = `chart-area-${nextGradient++}`;

  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly labels = input.required<readonly string[]>();
  readonly metrics = input.required<readonly ChartMetric[]>();

  readonly action = output<void>();

  protected readonly hidden = signal<readonly string[]>([]);
  protected readonly options = { legend: { visible: false } };
  protected readonly yAxis = { minimum: 0 };

  private readonly palette = computed(() => chartPalette(this.theme.isDark()));

  protected readonly gradients = computed(() =>
    this.metrics().map((metric, index) => ({
      id: `${this.key}-${metric.id}`,
      color: this.palette()[index % this.palette().length]!,
    })),
  );

  protected readonly legend = computed<ChartLegendItem[]>(() =>
    this.metrics().map((metric, index) => ({
      id: metric.id,
      label: metric.label,
      color: this.palette()[index % this.palette().length]!,
    })),
  );

  protected readonly series = computed<SfChartSeriesConfig[]>(() => {
    const rows = this.labels().map((label, index) => {
      const row: Record<string, string | number> = { x: label };
      for (const metric of this.metrics()) row[metric.id] = metric.values[index] ?? 0;
      return row;
    });
    // Hidden series are left out instead of flagged invisible, so the chart redraws cleanly.
    return this.metrics()
      .map((metric, index) => ({ metric, index }))
      .filter(({ metric }) => !this.hidden().includes(metric.id))
      .map(({ metric, index }) => ({
        type: 'SplineArea' as const,
        dataSource: rows,
        xName: 'x',
        yName: metric.id,
        name: metric.label,
        fill: `url(#${this.key}-${metric.id})`,
        opacity: 1,
        border: { width: 2.5, color: this.palette()[index % this.palette().length]! },
        marker: { visible: false },
      }));
  });
}
