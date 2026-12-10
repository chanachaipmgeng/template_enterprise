import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  computed,
  inject,
  input,
} from '@angular/core';
import {
  AreaSeriesService,
  AxisModel,
  CategoryService,
  ChartComponent,
  ChartModule,
  ColumnSeriesService,
  LegendService,
  LegendSettingsModel,
  LineSeriesService,
  SplineAreaSeriesService,
  SplineSeriesService,
  TooltipService,
  TooltipSettingsModel,
} from '@syncfusion/ej2-angular-charts';
import { ThemeService } from '../../../core/theme.service';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import {
  CHART_FONT,
  chartCornerFor,
  chartPalette,
  decorateChartAxis,
  decorateChartLegend,
  decorateChartTooltip,
  resolveChartFill,
  resolveChartHeight,
  resolveMarker,
} from '../chart-template';

export type SfChartSeriesType = 'Column' | 'Line' | 'Spline' | 'Area' | 'SplineArea';

export interface SfChartSeriesConfig {
  type: SfChartSeriesType;
  dataSource: object[];
  xName: string;
  yName: string;
  name?: string;
  fill?: string;
  width?: number;
  opacity?: number;
  dashArray?: string;
  columnWidth?: number;
  cornerRadius?: object;
  marker?: object;
}

export interface SfChartOptions {
  height?: string;
  title?: string;
  legend?: LegendSettingsModel;
  tooltip?: TooltipSettingsModel;
  motion?: MotionInput;
}

@Component({
  selector: 'app-sf-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChartModule, MotionWrapperComponent],
  providers: [
    CategoryService,
    ColumnSeriesService,
    LineSeriesService,
    SplineSeriesService,
    AreaSeriesService,
    SplineAreaSeriesService,
    LegendService,
    TooltipService,
  ],
  template: `
    <app-motion-wrapper [config]="options().motion ?? motion()" variant="scale-glass" [refreshKey]="refreshKey()">
      <div #hostBox class="sf-chart-wrap">
        @for (chartKey of [chartInstanceKey()]; track chartKey) {
          <ejs-chart
            #chartRef
            style="display: block; width: 100%"
            [height]="resolvedHeight()"
            background="transparent"
            [theme]="theme.sfTheme()"
            [palettes]="palettes()"
            [title]="options().title ?? ''"
            [titleStyle]="titleStyle"
            [primaryXAxis]="resolvedXAxis()"
            [primaryYAxis]="resolvedYAxis()"
            [chartArea]="chartArea"
            [legendSettings]="resolvedLegend()"
            [tooltip]="resolvedTooltip()"
          >
            <e-series-collection>
              @for (series of displaySeries(); track series.name || series.yName) {
                <e-series
                  [type]="series.type"
                  [dataSource]="series.dataSource"
                  [xName]="series.xName"
                  [yName]="series.yName"
                  [name]="series.name ?? ''"
                  [fill]="series.fill ?? ''"
                  [width]="series.width ?? 2.5"
                  [opacity]="series.opacity ?? 1"
                  [dashArray]="series.dashArray ?? ''"
                  [columnWidth]="series.columnWidth ?? 0.56"
                  [cornerRadius]="series.cornerRadius ?? null"
                  [marker]="series.marker ?? null"
                />
              }
            </e-series-collection>
          </ejs-chart>
        }
      </div>
    </app-motion-wrapper>
  `,
  styles: `
    :host, .sf-chart-wrap { display: block; width: 100%; min-width: 0; }
  `,
})
export class SfChartComponent implements AfterViewInit, OnDestroy {
  protected readonly theme = inject(ThemeService);

  @ViewChild('chartRef') private chartRef?: ChartComponent;
  @ViewChild('hostBox') private hostBox?: ElementRef<HTMLElement>;

  /** Single Column series shorthand. Ignored when [series] is set. */
  readonly data = input<readonly { x: string; y: number }[]>([]);
  readonly seriesName = input('จำนวน');
  readonly series = input<readonly SfChartSeriesConfig[]>([]);
  readonly height = input('240px');
  readonly motion = input<MotionInput>(undefined);
  readonly primaryXAxis = input<AxisModel>({ valueType: 'Category' });
  readonly primaryYAxis = input<AxisModel>({});
  readonly options = input<SfChartOptions>({});

  protected readonly chartArea = { border: { width: 0 } };
  protected readonly titleStyle = { fontFamily: CHART_FONT, size: '14px', fontWeight: '600' };
  protected readonly palettes = computed(() => chartPalette(this.theme.isDark()));

  private readonly resolvedSeries = computed<SfChartSeriesConfig[]>(() => {
    const explicit = this.series();
    if (explicit.length) return [...explicit];
    const rows = this.data();
    if (!rows.length) return [];
    return [
      {
        type: 'Column',
        dataSource: [...rows],
        xName: 'x',
        yName: 'y',
        name: this.seriesName(),
        fill: '#3154cc',
      },
    ];
  });

  protected readonly chartInstanceKey = computed(() =>
    [this.theme.sfTheme(), ...this.resolvedSeries().map((series) => `${series.type}:${series.name ?? series.yName}`)].join('|'),
  );

  protected readonly displaySeries = computed(() => {
    const dark = this.theme.isDark();
    const list = this.resolvedSeries();
    return list.map((series, index) => {
      const area = series.type === 'Area' || series.type === 'SplineArea';
      const line = series.type === 'Line' || series.type === 'Spline' || area;
      const marker = series.marker ?? (line ? { visible: true, width: 7, height: 7, shape: 'Circle' } : {});
      return {
        ...series,
        fill: resolveChartFill(series.fill, dark),
        marker: resolveMarker(marker, dark),
        cornerRadius: series.cornerRadius ?? chartCornerFor(series.type, index, list),
        opacity: series.opacity ?? (area ? 0.35 : 1),
      };
    });
  });

  protected readonly resolvedHeight = computed(() => resolveChartHeight(this.options().height ?? this.height()));
  protected readonly resolvedXAxis = computed(() => decorateChartAxis(this.primaryXAxis(), this.theme.isDark(), 'x'));
  protected readonly resolvedYAxis = computed(() => decorateChartAxis(this.primaryYAxis(), this.theme.isDark(), 'y'));
  protected readonly refreshKey = computed(() =>
    this.resolvedSeries()
      .map((series) => `${series.name ?? series.yName}:${series.dataSource.length}`)
      .join('|'),
  );
  protected readonly resolvedLegend = computed(() =>
    decorateChartLegend(this.options().legend, {
      visible: this.displaySeries().length > 1,
      position: 'Top',
    }),
  );
  protected readonly resolvedTooltip = computed(() =>
    decorateChartTooltip(this.options().tooltip, { enable: true, shared: true }),
  );

  private resizeObserver?: ResizeObserver;
  private resizeTimer?: ReturnType<typeof setTimeout>;
  private destroyed = false;

  ngAfterViewInit(): void {
    if (typeof ResizeObserver === 'undefined' || !this.hostBox?.nativeElement) return;
    this.resizeObserver = new ResizeObserver(() => {
      if (this.resizeTimer) clearTimeout(this.resizeTimer);
      this.resizeTimer = setTimeout(() => {
        if (!this.destroyed && this.chartRef && !this.chartRef.isDestroyed) {
          this.chartRef.refresh();
        }
      }, 150);
    });
    this.resizeObserver.observe(this.hostBox.nativeElement);
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    if (this.resizeTimer) clearTimeout(this.resizeTimer);
    this.resizeObserver?.disconnect();
  }
}
