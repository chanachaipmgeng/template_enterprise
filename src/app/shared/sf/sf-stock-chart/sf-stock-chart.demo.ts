import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { type PeriodsModel, type StockChartIndicatorModel } from '@syncfusion/ej2-angular-charts';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { catalogOn, catalogOneOf, type SfCatalogToggleSource } from '../sf-catalog-demo';
import {
  SF_STOCK_EXPORT_PROVIDERS,
  SF_STOCK_INDICATOR_PROVIDERS,
  SF_STOCK_TRENDLINE_PROVIDERS,
  SfStockChartComponent,
  type SfStockSeries,
  type SfStockSeriesType,
} from './sf-stock-chart';

const SERIES_TYPES = ['Candle', 'Hilo', 'HiloOpenClose', 'Line', 'Spline', 'Area', 'Column'] as const satisfies readonly SfStockSeriesType[];

const PERIODS: PeriodsModel[] = [
  { intervalType: 'Months', interval: 1, text: '1ด' },
  { intervalType: 'Months', interval: 3, text: '3ด', selected: true },
  { text: 'ทั้งหมด' },
];

const PRICES = dailyPrices(90);

@Component({
  selector: 'app-sf-stock-chart-catalog-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfStockChartComponent, CatalogVariants, CatalogVariant],
  providers: [...SF_STOCK_INDICATOR_PROVIDERS, ...SF_STOCK_TRENDLINE_PROVIDERS, ...SF_STOCK_EXPORT_PROVIDERS],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ตามตัวเลือก">
        <app-sf-stock-chart
          [series]="series()"
          [periods]="periods"
          [indicators]="indicators()"
          [periodSelector]="periodSelector()"
          [rangeNavigator]="rangeNavigator()"
          [crosshair]="crosshair()"
          [enableExport]="exportOn()"
          height="360px"
          motion="none"
        />
      </app-catalog-variant>
      <app-catalog-variant label="เส้น">
        <app-sf-stock-chart
          [series]="lineSeries"
          [indicators]="lineIndicators"
          [periodSelector]="false"
          [rangeNavigator]="false"
          [crosshair]="false"
          height="220px"
          motion="none"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
})
export class SfStockChartCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true }) as SfCatalogToggleSource | null;
  protected readonly periods = PERIODS;
  protected readonly lineIndicators: StockChartIndicatorModel[] = [];
  protected readonly lineSeries: SfStockSeries[] = [{
    type: 'Line',
    dataSource: PRICES,
    xName: 'date',
    yName: 'close',
    open: 'open',
    high: 'high',
    low: 'low',
    close: 'close',
    name: 'ราคา',
  }];
  protected readonly periodSelector = computed(() => catalogOn(this.ctx, 'periodSelector', true));
  protected readonly rangeNavigator = computed(() => catalogOn(this.ctx, 'rangeNavigator', true));
  protected readonly crosshair = computed(() => catalogOn(this.ctx, 'crosshair', true));
  protected readonly exportOn = computed(() => catalogOn(this.ctx, 'export', false));
  protected readonly indicators = computed<StockChartIndicatorModel[]>(() =>
    catalogOn(this.ctx, 'indicators', true)
      ? [{ type: 'Sma', period: 10, seriesName: 'ราคา', field: 'Close' }]
      : [],
  );
  protected readonly series = computed<SfStockSeries[]>(() => {
    const type = catalogOneOf(this.ctx, 'seriesType', SERIES_TYPES, 'Candle');
    const trendlines = catalogOn(this.ctx, 'trendlines', false) ? [{ type: 'Linear', name: 'แนวโน้ม' }] : undefined;
    return [{
      type,
      dataSource: PRICES,
      xName: 'date',
      yName: 'close',
      open: 'open',
      high: 'high',
      low: 'low',
      close: 'close',
      name: 'ราคา',
      trendlines,
    }];
  });
}

function dailyPrices(count: number): object[] {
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
