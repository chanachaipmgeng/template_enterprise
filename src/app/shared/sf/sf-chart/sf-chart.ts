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
  viewChild,
} from '@angular/core';
import {
  AccumulationChartComponent,
  AccumulationChartModule,
  AnimationModel,
  AreaSeriesService,
  AxisModel,
  CategoryService,
  ChartComponent,
  ChartModel,
  ChartModule,
  ColumnSeriesService,
  CrosshairSettingsModel,
  ExportType,
  LegendService,
  LegendSettingsModel,
  LineSeriesService,
  SplineAreaSeriesService,
  SplineSeriesService,
  TooltipService,
  TooltipSettingsModel,
  ZoomSettingsModel,
} from '@syncfusion/ej2-angular-charts';
import { ThemeService } from '../../../core/theme.service';
import { prefersReducedMotion } from '../../motion/count-up';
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
import { applyUnboundSfOptions } from '../sf-options';

export type SfChartSeriesType =
  | 'Column'
  | 'Line'
  | 'Spline'
  | 'Area'
  | 'SplineArea'
  | 'Bar'
  | 'StackingColumn'
  | 'StackingBar'
  | 'StackingArea'
  | 'StackingLine'
  | 'RangeColumn'
  | 'RangeArea'
  | 'Scatter'
  | 'Bubble'
  | 'Candle'
  | 'Hilo'
  | 'HiloOpenClose'
  | 'Pie'
  | 'Doughnut'
  | 'Donut'
  | 'Funnel'
  | 'Pyramid';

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
  /** Field names for range, candle, and Hilo series. */
  high?: string;
  low?: string;
  open?: string;
  close?: string;
  /** Field name for bubble size. */
  size?: string;
  pointColorMapping?: string;
  /** Cartesian labels are applied on the marker. Pie labels bind directly. */
  dataLabel?: object;
  visible?: boolean;
  /** Doughnut radius. `Doughnut` and `Donut` default to 55%. */
  innerRadius?: string;
  explode?: boolean;
  explodeOffset?: string;
  startAngle?: number;
  endAngle?: number;
  /** Draw-in animation. Defaults to on, and off when the user asked for reduced motion. */
  animation?: AnimationModel;
  /** Name of a secondary y axis declared in `options.axes`, for dual-axis charts. */
  yAxisName?: string;
  /** Outline of area and column series, for example `{ width: 2.5, color }` for the line on top of an area. */
  border?: { width?: number; color?: string };
}

/** Wrapper options. ChartModel fields pass through; `legend` stays the shorthand for `legendSettings`. */
export interface SfChartOptions extends Partial<Omit<ChartModel, 'height' | 'title' | 'tooltip' | 'series'>> {
  height?: string;
  title?: string;
  legend?: LegendSettingsModel;
  tooltip?: TooltipSettingsModel;
  motion?: MotionInput;
  /** Extra AccumulationChart fields used when the series is pie, doughnut, funnel, or pyramid. */
  accumulation?: object;
}

const ACCUMULATION = new Set<SfChartSeriesType>(['Pie', 'Doughnut', 'Donut', 'Funnel', 'Pyramid']);

const CARTESIAN_BOUND = [
  'width',
  'height',
  'title',
  'titleStyle',
  'theme',
  'background',
  'palettes',
  'primaryXAxis',
  'primaryYAxis',
  'axes',
  'chartArea',
  'legendSettings',
  'tooltip',
  'crosshair',
  'zoomSettings',
  'annotations',
  'selectionMode',
  'enableExport',
  'series',
];

@Component({
  selector: 'app-sf-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChartModule, AccumulationChartModule, MotionWrapperComponent],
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
        @if (pieMode()) {
          @for (chartKey of [chartInstanceKey()]; track chartKey) {
            <ejs-accumulationchart
              #pieRef
              style="display: block; width: 100%"
              [width]="options().width ?? '100%'"
              [height]="resolvedHeight()"
              background="transparent"
              [theme]="theme.sfTheme()"
              [enableAnimation]="!motionOff()"
              [title]="options().title ?? ''"
              [titleStyle]="titleStyle"
              [legendSettings]="resolvedLegend()"
              [tooltip]="resolvedTooltip()"
              [enableSmartLabels]="true"
            >
              <e-accumulation-series-collection>
                @for (series of pieSeries(); track series.name || series.yName) {
                  <e-accumulation-series
                    [type]="series.pieType"
                    [dataSource]="series.dataSource"
                    [xName]="series.xName"
                    [yName]="series.yName"
                    [name]="series.name ?? ''"
                    [innerRadius]="series.innerRadius"
                    [explode]="series.explode ?? false"
                    [explodeOffset]="series.explodeOffset ?? '10%'"
                    [palettes]="palettes()"
                    [dataLabel]="series.dataLabel ?? hiddenLabel"
                    [startAngle]="series.startAngle ?? 0"
                    [endAngle]="series.endAngle ?? null"
                    [opacity]="series.opacity ?? 1"
                    [pointColorMapping]="series.pointColorMapping ?? ''"
                    [visible]="series.visible ?? true"
                    [animation]="series.animation ?? seriesAnimation"
                  />
                }
              </e-accumulation-series-collection>
            </ejs-accumulationchart>
          }
        } @else {
          @for (chartKey of [chartInstanceKey()]; track chartKey) {
            <ejs-chart
              #chartRef
              style="display: block; width: 100%"
              [width]="options().width ?? '100%'"
              [height]="resolvedHeight()"
              background="transparent"
              [theme]="theme.sfTheme()"
              [palettes]="palettes()"
              [title]="options().title ?? ''"
              [titleStyle]="titleStyle"
              [primaryXAxis]="resolvedXAxis()"
              [primaryYAxis]="resolvedYAxis()"
              [axes]="resolvedAxes()"
              [chartArea]="chartArea"
              [legendSettings]="resolvedLegend()"
              [tooltip]="resolvedTooltip()"
              [crosshair]="resolvedCrosshair()"
              [zoomSettings]="resolvedZoom()"
              [annotations]="resolvedAnnotations()"
              [selectionMode]="resolvedSelection()"
              [enableExport]="resolvedExport()"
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
                    [high]="series.high ?? ''"
                    [low]="series.low ?? ''"
                    [open]="series.open ?? ''"
                    [close]="series.close ?? ''"
                    [size]="series.size ?? ''"
                    [pointColorMapping]="series.pointColorMapping ?? ''"
                    [visible]="series.visible ?? true"
                    [animation]="series.animation ?? seriesAnimation"
                    [yAxisName]="series.yAxisName ?? null"
                    [border]="series.border ?? noBorder"
                  />
                }
              </e-series-collection>
            </ejs-chart>
          }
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
  @ViewChild('pieRef') private pieRef?: AccumulationChartComponent;
  @ViewChild('hostBox') private hostBox?: ElementRef<HTMLElement>;

  private readonly chartQuery = viewChild<ChartComponent>('chartRef');
  private readonly pieQuery = viewChild<AccumulationChartComponent>('pieRef');

  /** Single Column series shorthand. Ignored when [series] is set. */
  readonly data = input<readonly { x: string; y: number }[]>([]);
  readonly seriesName = input('จำนวน');
  readonly series = input<readonly SfChartSeriesConfig[]>([]);
  readonly height = input('240px');
  readonly motion = input<MotionInput>(undefined);
  readonly primaryXAxis = input<AxisModel>({ valueType: 'Category' });
  readonly primaryYAxis = input<AxisModel>({});
  readonly crosshair = input<CrosshairSettingsModel | null>(null);
  readonly zoomSettings = input<ZoomSettingsModel | null>(null);
  readonly annotations = input<object[]>([]);
  readonly selectionMode = input<NonNullable<ChartModel['selectionMode']>>('None');
  readonly enableExport = input(false);
  readonly options = input<SfChartOptions>({});

  protected readonly chartArea = { border: { width: 0 } };
  protected readonly titleStyle = { fontFamily: CHART_FONT, size: '14px', fontWeight: '600' };
  protected readonly hiddenLabel = { visible: false };
  protected readonly noBorder = { width: 0 };
  /** Draw-in follows the user's motion preference, read once when the chart is created. */
  protected readonly seriesAnimation: AnimationModel = { enable: !prefersReducedMotion() };
  protected readonly palettes = computed(() => chartPalette(this.theme.isDark()));

  constructor() {
    applyUnboundSfOptions(this.chartQuery, this.options, CARTESIAN_BOUND);
    applyUnboundSfOptions(this.pieQuery, this.accumulationOptions, [
      'width',
      'height',
      'title',
      'titleStyle',
      'theme',
      'background',
      'legendSettings',
      'tooltip',
      'enableAnimation',
      'enableSmartLabels',
      'series',
    ]);
  }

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

  protected readonly pieMode = computed(() => this.resolvedSeries().some((series) => ACCUMULATION.has(series.type)));

  protected readonly chartInstanceKey = computed(() =>
    [
      this.theme.sfTheme(),
      this.pieMode() ? 'pie' : 'cartesian',
      ...this.resolvedSeries().map((series) => `${series.type}:${series.name ?? series.yName}`),
    ].join('|'),
  );

  protected readonly displaySeries = computed(() => {
    const dark = this.theme.isDark();
    const list = this.resolvedSeries();
    return list.map((series, index) => {
      const area =
        series.type === 'Area' ||
        series.type === 'SplineArea' ||
        series.type === 'StackingArea' ||
        series.type === 'RangeArea';
      const line = series.type === 'Line' || series.type === 'Spline' || series.type === 'StackingLine' || area;
      const scatter = series.type === 'Scatter' || series.type === 'Bubble';
      const marker = resolveMarker(
        series.marker ?? (line || scatter ? { visible: true, width: 7, height: 7, shape: 'Circle' } : {}),
        dark,
      ) as Record<string, unknown>;
      if (series.dataLabel && !ACCUMULATION.has(series.type)) marker['dataLabel'] = series.dataLabel;
      const doughnut = series.type === 'Doughnut' || series.type === 'Donut';
      return {
        ...series,
        fill: resolveChartFill(series.fill, dark),
        marker,
        cornerRadius: series.cornerRadius ?? chartCornerFor(series.type, index, list),
        opacity: series.opacity ?? (area ? 0.35 : 1),
        pieType: doughnut ? 'Pie' : series.type === 'Funnel' || series.type === 'Pyramid' ? series.type : 'Pie',
        innerRadius: series.innerRadius ?? (doughnut ? '55%' : '0%'),
      };
    });
  });

  protected readonly pieSeries = computed(() => this.displaySeries().filter((series) => ACCUMULATION.has(series.type)));

  protected readonly resolvedHeight = computed(() => resolveChartHeight(this.options().height ?? this.height()));
  protected readonly resolvedXAxis = computed(() =>
    decorateChartAxis(this.options().primaryXAxis ?? this.primaryXAxis(), this.theme.isDark(), 'x'),
  );
  protected readonly resolvedYAxis = computed(() =>
    decorateChartAxis(this.options().primaryYAxis ?? this.primaryYAxis(), this.theme.isDark(), 'y'),
  );
  /** Extra axes, for example a secondary y axis (`opposedPosition: true`) that a series reaches with `yAxisName`. */
  protected readonly resolvedAxes = computed(() =>
    (this.options().axes ?? []).map((axis) => decorateChartAxis(axis, this.theme.isDark(), 'y')),
  );
  protected readonly refreshKey = computed(() =>
    this.resolvedSeries()
      .map((series) => `${series.name ?? series.yName}:${series.dataSource.length}`)
      .join('|'),
  );
  protected readonly resolvedLegend = computed(() =>
    decorateChartLegend(this.options().legendSettings ?? this.options().legend, {
      visible: this.displaySeries().length > 1,
      position: 'Top',
    }),
  );
  protected readonly resolvedTooltip = computed(() =>
    decorateChartTooltip(this.options().tooltip, { enable: true, shared: !this.pieMode() }),
  );
  protected readonly resolvedCrosshair = computed(() => this.options().crosshair ?? this.crosshair() ?? { enable: false });
  protected readonly resolvedZoom = computed(() => this.options().zoomSettings ?? this.zoomSettings() ?? { enable: false });
  protected readonly resolvedAnnotations = computed(() => this.options().annotations ?? this.annotations());
  protected readonly resolvedSelection = computed(() => this.options().selectionMode ?? this.selectionMode());
  protected readonly resolvedExport = computed(() => this.options().enableExport ?? this.enableExport());
  protected readonly motionOff = computed(() => isMotionOff(this.options().motion ?? this.motion()));
  private readonly accumulationOptions = computed(() => ({
    ...(this.options().accumulation ?? {}),
    ...this.options(),
  }));

  private resizeObserver?: ResizeObserver;
  private resizeTimer?: ReturnType<typeof setTimeout>;
  private destroyed = false;

  ngAfterViewInit(): void {
    if (typeof ResizeObserver === 'undefined' || !this.hostBox?.nativeElement) return;
    this.resizeObserver = new ResizeObserver(() => {
      if (this.resizeTimer) clearTimeout(this.resizeTimer);
      this.resizeTimer = setTimeout(() => this.refreshChart(), 150);
    });
    this.resizeObserver.observe(this.hostBox.nativeElement);
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    if (this.resizeTimer) clearTimeout(this.resizeTimer);
    this.resizeObserver?.disconnect();
  }

  /** Prints the cartesian or accumulation chart. Requires `SF_CHART_EXPORT_PROVIDERS`. */
  print(): void {
    this.activeChart()?.print();
  }

  /** Exports the cartesian or accumulation chart. Requires `SF_CHART_EXPORT_PROVIDERS`. */
  exportChart(type: ExportType = 'PNG', fileName = 'chart'): void {
    const chart = this.activeChart() as { export?: (kind: ExportType, name: string) => void } | undefined;
    chart?.export?.(type, fileName);
  }

  private refreshChart(): void {
    if (this.destroyed) return;
    const chart = this.activeChart();
    if (chart && !chart.isDestroyed) chart.refresh();
  }

  private activeChart(): { refresh(): void; isDestroyed: boolean; print(): void } | undefined {
    return this.chartRef ?? this.pieRef;
  }
}

function isMotionOff(motion: MotionInput): boolean {
  if (motion === false || motion === 'none') return true;
  return typeof motion === 'object' && motion != null && Boolean(motion.disabled);
}
