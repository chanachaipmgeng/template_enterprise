import {
  AccumulationAnnotationService,
  AccumulationDataLabelService,
  AccumulationLegendService,
  AccumulationSelectionService,
  AccumulationTooltipService,
  BarSeriesService,
  BubbleSeriesService,
  CandleSeriesService,
  ChartAnnotationService,
  CrosshairService,
  DataLabelService,
  DateTimeCategoryService,
  DateTimeService,
  ExportService,
  FunnelSeriesService,
  HiloOpenCloseSeriesService,
  HiloSeriesService,
  PieSeriesService,
  PyramidSeriesService,
  RangeAreaSeriesService,
  RangeColumnSeriesService,
  ScatterSeriesService,
  ScrollBarService,
  SelectionService,
  StackingAreaSeriesService,
  StackingBarSeriesService,
  StackingColumnSeriesService,
  StackingLineSeriesService,
  ZoomService,
} from '@syncfusion/ej2-angular-charts';

/** Bar series. Add on the screen that renders `Bar`. */
export const SF_CHART_BAR_PROVIDERS = [BarSeriesService];

/** Stacked column, bar, area, and line series. */
export const SF_CHART_STACK_PROVIDERS = [
  StackingColumnSeriesService,
  StackingBarSeriesService,
  StackingAreaSeriesService,
  StackingLineSeriesService,
];

/** Range column and range area series. */
export const SF_CHART_RANGE_PROVIDERS = [RangeColumnSeriesService, RangeAreaSeriesService];

/** Scatter series. */
export const SF_CHART_SCATTER_PROVIDERS = [ScatterSeriesService];

/** Bubble series. */
export const SF_CHART_BUBBLE_PROVIDERS = [BubbleSeriesService];

/** Candle, Hilo, and HiloOpenClose series, plus a date axis. */
export const SF_CHART_CANDLE_PROVIDERS = [
  CandleSeriesService,
  HiloSeriesService,
  HiloOpenCloseSeriesService,
  DateTimeService,
];

/** Date and date-time category axes. */
export const SF_CHART_DATETIME_PROVIDERS = [DateTimeService, DateTimeCategoryService];

/**
 * Pie, doughnut, funnel, and pyramid render through AccumulationChart.
 * Doughnut is a pie series with `innerRadius`.
 */
export const SF_CHART_PIE_PROVIDERS = [
  PieSeriesService,
  FunnelSeriesService,
  PyramidSeriesService,
  AccumulationLegendService,
  AccumulationTooltipService,
  AccumulationDataLabelService,
  AccumulationAnnotationService,
  AccumulationSelectionService,
];

/** Zoom and pan. */
export const SF_CHART_ZOOM_PROVIDERS = [ZoomService, ScrollBarService];

/** Crosshair. */
export const SF_CHART_CROSSHAIR_PROVIDERS = [CrosshairService];

/** Data labels. On cartesian series they travel on `marker.dataLabel`. */
export const SF_CHART_DATALABEL_PROVIDERS = [DataLabelService];

/** Chart annotations. */
export const SF_CHART_ANNOTATION_PROVIDERS = [ChartAnnotationService];

/** Export and print. */
export const SF_CHART_EXPORT_PROVIDERS = [ExportService];

/** Point, series, and drag selection. */
export const SF_CHART_SELECTION_PROVIDERS = [SelectionService];
