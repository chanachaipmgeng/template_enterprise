import { ChangeDetectionStrategy, Component, computed, inject, viewChild } from '@angular/core';
import { type AxisModel, type ChartModel } from '@syncfusion/ej2-angular-charts';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { catalogOn, catalogOneOf, type SfCatalogToggleSource } from '../sf-catalog-demo';
import { SfChartComponent, type SfChartOptions, type SfChartSeriesConfig, type SfChartSeriesType } from './sf-chart';
import {
  SF_CHART_ANNOTATION_PROVIDERS,
  SF_CHART_BAR_PROVIDERS,
  SF_CHART_BUBBLE_PROVIDERS,
  SF_CHART_CANDLE_PROVIDERS,
  SF_CHART_CROSSHAIR_PROVIDERS,
  SF_CHART_DATALABEL_PROVIDERS,
  SF_CHART_DATETIME_PROVIDERS,
  SF_CHART_EXPORT_PROVIDERS,
  SF_CHART_PIE_PROVIDERS,
  SF_CHART_RANGE_PROVIDERS,
  SF_CHART_SCATTER_PROVIDERS,
  SF_CHART_SELECTION_PROVIDERS,
  SF_CHART_STACK_PROVIDERS,
  SF_CHART_ZOOM_PROVIDERS,
} from './sf-chart.providers';

const SERIES_TYPES = [
  'Column', 'Line', 'Spline', 'Area', 'SplineArea', 'Bar',
  'StackingColumn', 'StackingBar', 'StackingArea', 'StackingLine',
  'RangeColumn', 'RangeArea', 'Scatter', 'Bubble',
  'Candle', 'Hilo', 'HiloOpenClose', 'Pie', 'Doughnut', 'Donut', 'Funnel', 'Pyramid',
] as const satisfies readonly SfChartSeriesType[];

const ACCUMULATION = new Set<SfChartSeriesType>(['Pie', 'Doughnut', 'Donut', 'Funnel', 'Pyramid']);
const OHLC = new Set<SfChartSeriesType>(['Candle', 'Hilo', 'HiloOpenClose']);
const RANGE = new Set<SfChartSeriesType>(['RangeColumn', 'RangeArea']);
const STACK = new Set<SfChartSeriesType>(['StackingColumn', 'StackingBar', 'StackingArea', 'StackingLine']);
const SELECTION = ['None', 'Point', 'Series', 'Cluster', 'DragXY', 'DragX', 'DragY', 'Lasso'] as const;

const MONTHS = [
  { x: 'ม.ค.', y: 42, y2: 28, high: 58, low: 30, size: 8 },
  { x: 'ก.พ.', y: 48, y2: 31, high: 62, low: 34, size: 11 },
  { x: 'มี.ค.', y: 39, y2: 36, high: 55, low: 27, size: 7 },
  { x: 'เม.ย.', y: 55, y2: 33, high: 70, low: 40, size: 14 },
  { x: 'พ.ค.', y: 61, y2: 44, high: 74, low: 46, size: 16 },
  { x: 'มิ.ย.', y: 52, y2: 41, high: 66, low: 38, size: 12 },
];

const SLICES = [
  { x: 'ร่าง', y: 18 },
  { x: 'กำลังทำ', y: 12 },
  { x: 'รอตรวจ', y: 7 },
  { x: 'เสร็จ', y: 9 },
];

const CANDLES = dailyCandles(24);

@Component({
  selector: 'app-sf-chart-catalog-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfChartComponent, CatalogVariants, CatalogVariant],
  providers: [
    ...SF_CHART_BAR_PROVIDERS,
    ...SF_CHART_STACK_PROVIDERS,
    ...SF_CHART_RANGE_PROVIDERS,
    ...SF_CHART_SCATTER_PROVIDERS,
    ...SF_CHART_BUBBLE_PROVIDERS,
    ...SF_CHART_CANDLE_PROVIDERS,
    ...SF_CHART_DATETIME_PROVIDERS,
    ...SF_CHART_PIE_PROVIDERS,
    ...SF_CHART_ZOOM_PROVIDERS,
    ...SF_CHART_CROSSHAIR_PROVIDERS,
    ...SF_CHART_DATALABEL_PROVIDERS,
    ...SF_CHART_ANNOTATION_PROVIDERS,
    ...SF_CHART_EXPORT_PROVIDERS,
    ...SF_CHART_SELECTION_PROVIDERS,
  ],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ตามตัวเลือก">
        <app-sf-chart
          [series]="series()"
          [options]="options()"
          [primaryXAxis]="xAxis()"
          [crosshair]="crosshair()"
          [zoomSettings]="zoom()"
          [annotations]="annotations()"
          [selectionMode]="selection()"
          [enableExport]="exportOn()"
          height="260px"
          motion="none"
        />
        <div class="row">
          <button type="button" class="e-btn e-small e-outline" (click)="print()">พิมพ์</button>
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="เส้น">
        <app-sf-chart [series]="lineSeries" height="200px" motion="none" />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .row { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-top: var(--space-2-5); }
  `,
})
export class SfChartCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true }) as SfCatalogToggleSource | null;
  private readonly chart = viewChild(SfChartComponent);

  protected readonly seriesType = computed(() => catalogOneOf(this.ctx, 'seriesType', SERIES_TYPES, 'Column'));
  protected readonly series = computed(() => chartSeries(this.seriesType(), catalogOn(this.ctx, 'dataLabels', false)));
  protected readonly options = computed<SfChartOptions>(() => ({
    ...((this.ctx?.options() ?? {}) as SfChartOptions),
    height: '260px',
    motion: 'none',
  }));
  protected readonly xAxis = computed<AxisModel>(() =>
    OHLC.has(this.seriesType())
      ? { valueType: 'DateTime', labelFormat: 'd MMM' }
      : { valueType: 'Category' },
  );
  protected readonly crosshair = computed(() => ({ enable: catalogOn(this.ctx, 'crosshair', false), lineType: 'Both' as const }));
  protected readonly zoom = computed(() => ({
    enable: catalogOn(this.ctx, 'zoom', false),
    enableSelectionZooming: catalogOn(this.ctx, 'zoom', false),
    enablePan: catalogOn(this.ctx, 'zoom', false),
  }));
  protected readonly annotations = computed(() =>
    catalogOn(this.ctx, 'annotations', false) && !ACCUMULATION.has(this.seriesType())
      ? [{ content: '<div>สูงสุด</div>', x: 'พ.ค.', y: 61, coordinateUnits: 'Point', region: 'Chart' }]
      : [],
  );
  protected readonly selection = computed(() => {
    const value = catalogOneOf(this.ctx, 'selectionMode', SELECTION, 'None');
    return value as NonNullable<ChartModel['selectionMode']>;
  });
  protected readonly exportOn = computed(() => catalogOn(this.ctx, 'export', false));
  protected readonly lineSeries = chartSeries('Line', false);

  protected print(): void {
    this.chart()?.print();
  }
}

function chartSeries(type: SfChartSeriesType, labels: boolean): SfChartSeriesConfig[] {
  const dataLabel = labels ? { visible: true } : undefined;
  if (ACCUMULATION.has(type)) {
    return [{
      type,
      dataSource: SLICES,
      xName: 'x',
      yName: 'y',
      name: 'สถานะ',
      dataLabel,
      innerRadius: type === 'Doughnut' || type === 'Donut' ? '55%' : '0%',
    }];
  }
  if (OHLC.has(type)) {
    return [{
      type,
      dataSource: CANDLES,
      xName: 'date',
      yName: 'close',
      open: 'open',
      high: 'high',
      low: 'low',
      close: 'close',
      name: 'ราคา',
    }];
  }
  if (RANGE.has(type)) {
    return [{ type, dataSource: MONTHS, xName: 'x', yName: 'y', high: 'high', low: 'low', name: 'ช่วง' }];
  }
  if (type === 'Bubble') {
    return [{ type, dataSource: MONTHS, xName: 'x', yName: 'y', size: 'size', name: 'ขนาด', dataLabel }];
  }
  const first: SfChartSeriesConfig = { type, dataSource: MONTHS, xName: 'x', yName: 'y', name: 'ชุด ก', dataLabel };
  if (STACK.has(type)) return [first, { type, dataSource: MONTHS, xName: 'x', yName: 'y2', name: 'ชุด ข' }];
  return [first];
}

function dailyCandles(count: number): object[] {
  const start = new Date(2026, 0, 2);
  let price = 100;
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    const open = price;
    const close = Math.round((price + ((index % 5) - 2) * 1.4) * 10) / 10;
    price = close;
    return { date, open, close, high: Math.max(open, close) + 1.8, low: Math.min(open, close) - 1.6 };
  });
}
