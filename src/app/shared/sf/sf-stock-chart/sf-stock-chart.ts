import { ChangeDetectionStrategy, Component, computed, inject, input, viewChild } from '@angular/core';
import {
  AreaSeriesService,
  BollingerBandsService,
  CandleSeriesService,
  ColumnSeriesService,
  CrosshairService,
  DateTimeService,
  EmaIndicatorService,
  ExportService,
  ExportType,
  HiloOpenCloseSeriesService,
  HiloSeriesService,
  LineSeriesService,
  MacdIndicatorService,
  PeriodSelectorService,
  PeriodsModel,
  RangeTooltipService,
  RsiIndicatorService,
  SmaIndicatorService,
  SplineSeriesService,
  StockChartComponent,
  StockChartIndicatorModel,
  StockChartModel,
  StockChartModule,
  StockLegendService,
  TooltipService,
  TrendlinesService,
} from '@syncfusion/ej2-angular-charts';
import { ThemeService } from '../../../core/theme.service';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { CHART_FONT, resolveChartHeight } from '../chart-template';
import { applyUnboundSfOptions } from '../sf-options';

export type SfStockSeriesType = 'Candle' | 'Hilo' | 'HiloOpenClose' | 'Line' | 'Spline' | 'Area' | 'Column';

export interface SfStockSeries {
  type?: SfStockSeriesType;
  dataSource: object[];
  xName?: string;
  yName?: string;
  high?: string;
  low?: string;
  open?: string;
  close?: string;
  volume?: string;
  name?: string;
  trendlines?: object[];
}

/** Technical indicators. Provide these on the screen that turns indicators on. */
export const SF_STOCK_INDICATOR_PROVIDERS = [
  SmaIndicatorService,
  EmaIndicatorService,
  RsiIndicatorService,
  MacdIndicatorService,
  BollingerBandsService,
];

/** Trendlines drawn on a stock series. */
export const SF_STOCK_TRENDLINE_PROVIDERS = [TrendlinesService];

/** Export and print. */
export const SF_STOCK_EXPORT_PROVIDERS = [ExportService];

const BOUND = [
  'width',
  'height',
  'title',
  'titleStyle',
  'theme',
  'background',
  'primaryXAxis',
  'primaryYAxis',
  'legendSettings',
  'tooltip',
  'crosshair',
  'enablePeriodSelector',
  'enableSelector',
  'periods',
  'indicators',
  'series',
];

@Component({
  selector: 'app-sf-stock-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StockChartModule, MotionWrapperComponent],
  providers: [
    CandleSeriesService,
    HiloSeriesService,
    HiloOpenCloseSeriesService,
    LineSeriesService,
    SplineSeriesService,
    AreaSeriesService,
    ColumnSeriesService,
    DateTimeService,
    TooltipService,
    CrosshairService,
    StockLegendService,
    RangeTooltipService,
    PeriodSelectorService,
  ],
  template: `
    <app-motion-wrapper [config]="motion()" variant="scale-glass" [refreshKey]="refreshKey()">
      <ejs-stockchart
        #chart
        style="display: block; width: 100%"
        [width]="options().width ?? '100%'"
        [height]="resolvedHeight()"
        background="transparent"
        [theme]="theme.sfTheme()"
        [title]="options().title ?? title()"
        [titleStyle]="titleStyle"
        [primaryXAxis]="resolvedXAxis()"
        [primaryYAxis]="resolvedYAxis()"
        [legendSettings]="resolvedLegend()"
        [tooltip]="resolvedTooltip()"
        [crosshair]="resolvedCrosshair()"
        [enablePeriodSelector]="options().enablePeriodSelector ?? periodSelector()"
        [enableSelector]="options().enableSelector ?? rangeNavigator()"
        [periods]="resolvedPeriods()"
        [indicators]="resolvedIndicators()"
        [exportType]="resolvedExport()"
      >
        <e-stockchart-series-collection>
          @for (series of displaySeries(); track series.name || series.close || series.yName) {
            <e-stockchart-series
              [type]="series.type ?? 'Candle'"
              [dataSource]="series.dataSource"
              [xName]="series.xName ?? 'date'"
              [yName]="series.yName ?? series.close ?? 'close'"
              [high]="series.high ?? 'high'"
              [low]="series.low ?? 'low'"
              [open]="series.open ?? 'open'"
              [close]="series.close ?? 'close'"
              [volume]="series.volume ?? ''"
              [name]="series.name ?? ''"
              [trendlines]="series.trendlines ?? []"
            />
          }
        </e-stockchart-series-collection>
      </ejs-stockchart>
    </app-motion-wrapper>
  `,
  styles: `:host { display: block; width: 100%; min-width: 0; }`,
})
export class SfStockChartComponent {
  protected readonly theme = inject(ThemeService);
  private readonly chartRef = viewChild<StockChartComponent>('chart');

  readonly series = input<readonly SfStockSeries[]>([]);
  readonly title = input('');
  readonly height = input('420px');
  readonly periods = input<readonly PeriodsModel[]>([]);
  readonly indicators = input<readonly StockChartIndicatorModel[]>([]);
  readonly periodSelector = input(true);
  readonly rangeNavigator = input(true);
  readonly crosshair = input(true);
  /** Turns on the period-selector export buttons. Requires `SF_STOCK_EXPORT_PROVIDERS`. */
  readonly enableExport = input(false);
  readonly motion = input<MotionInput>(undefined);
  readonly options = input<Partial<StockChartModel>>({});

  protected readonly titleStyle = { fontFamily: CHART_FONT, size: '14px', fontWeight: '600' };
  protected readonly displaySeries = computed(() => [...this.series()]);
  protected readonly resolvedHeight = computed(() => resolveChartHeight(this.options().height ?? this.height(), '420px'));
  protected readonly resolvedXAxis = computed(() => this.options().primaryXAxis ?? {
    valueType: 'DateTime' as const,
    majorGridLines: { width: 0 },
    labelStyle: { fontFamily: CHART_FONT, size: '12px' },
  });
  protected readonly resolvedYAxis = computed(() => this.options().primaryYAxis ?? {
    labelStyle: { fontFamily: CHART_FONT, size: '12px' },
    majorTickLines: { width: 0 },
    lineStyle: { width: 0 },
  });
  protected readonly resolvedLegend = computed(() => ({
    visible: this.displaySeries().length > 1,
    textStyle: { fontFamily: CHART_FONT, size: '12px' },
    ...(this.options().legendSettings ?? {}),
  }));
  protected readonly resolvedTooltip = computed(() => ({ enable: true, ...(this.options().tooltip ?? {}) }));
  protected readonly resolvedCrosshair = computed(() => this.options().crosshair ?? { enable: this.crosshair() });
  protected readonly resolvedPeriods = computed(() => this.options().periods ?? [...this.periods()]);
  protected readonly resolvedIndicators = computed(() => {
    const indicators = this.options().indicators;
    return indicators ?? [...this.indicators()];
  });
  protected readonly resolvedExport = computed(() => {
    const fromOptions = this.options().exportType;
    if (fromOptions) return fromOptions;
    return this.enableExport() ? (['PNG', 'JPEG', 'SVG', 'PDF'] as ExportType[]) : [];
  });
  protected readonly refreshKey = computed(() => this.displaySeries().map((series) => series.dataSource.length).join('|'));

  constructor() {
    applyUnboundSfOptions(this.chartRef, this.options, [...BOUND, 'exportType']);
  }
}
