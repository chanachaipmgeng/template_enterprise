import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { ThemeService } from '../../../../core/theme.service';
import { chartPalette } from '../../../sf/chart-template';
import { SfChartComponent, type SfChartSeriesConfig } from '../../../sf/sf-chart/sf-chart';
import { ChartCardComponent } from '../chart-card';
import { deltaOf, type ChartOption } from '../chart-model';
import { ChartSegmentedComponent } from '../chart-segmented';

export interface ChartTrendPoint {
  x: string;
  y: number;
}

/** Line card: latest value, change over the shown period, a smooth line with markers, and a period switch. */
@Component({
  selector: 'app-chart-trend-line',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChartCardComponent, ChartSegmentedComponent, SfChartComponent],
  template: `
    <app-chart-card
      [title]="title()"
      [subtitle]="subtitle()"
      [value]="latest()"
      [delta]="delta()"
      [deltaLabel]="deltaLabel()"
      (action)="action.emit()"
    >
      <app-chart-segmented cardFilters [items]="periods()" [label]="title()" [value]="selected()" (valueChange)="choose($event)" />
      <!-- The chart is drawn when it scrolls into view, so the draw-in animation is seen. -->
      @defer (on viewport) {
        <app-sf-chart [series]="series()" [primaryYAxis]="yAxis" [options]="options" height="250px" motion="none" />
      } @placeholder {
        <div style="height: 250px"></div>
      }
    </app-chart-card>
  `,
  styles: `
    :host { display: block; min-width: 0; }
  `,
})
export class ChartTrendLineComponent {
  private readonly theme = inject(ThemeService);

  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly seriesLabel = input.required<string>();
  readonly periods = input.required<readonly ChartOption[]>();
  /** Points per period id. */
  readonly rows = input.required<Readonly<Record<string, readonly ChartTrendPoint[]>>>();
  readonly deltaLabel = input('');
  readonly unit = input('');

  readonly action = output<void>();
  readonly periodChange = output<string>();

  protected readonly choice = signal<string | null>(null);
  protected readonly options = { legend: { visible: false } };
  protected readonly yAxis = { minimum: 0 };

  private readonly palette = computed(() => chartPalette(this.theme.isDark()));

  protected readonly selected = computed(() => this.choice() ?? this.periods()[0]?.id ?? '');
  private readonly points = computed(() => this.rows()[this.selected()] ?? []);
  protected readonly latest = computed(() => {
    const last = this.points().at(-1);
    return last ? `${this.unit()}${last.y.toLocaleString('en-US')}` : '';
  });
  protected readonly delta = computed(() => {
    const points = this.points();
    return points.length > 1 ? deltaOf(points.at(-1)!.y, points[0]!.y) : null;
  });

  protected readonly series = computed<SfChartSeriesConfig[]>(() => [
    {
      type: 'Spline',
      dataSource: [...this.points()],
      xName: 'x',
      yName: 'y',
      name: this.seriesLabel(),
      fill: this.palette()[0],
      width: 3,
      marker: { visible: true, width: 9, height: 9, shape: 'Circle', fill: this.palette()[0] },
    },
  ]);

  protected choose(id: string): void {
    if (id === this.selected()) return;
    this.choice.set(id);
    this.periodChange.emit(id);
  }
}
