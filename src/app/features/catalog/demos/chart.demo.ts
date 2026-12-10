import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import {
  SfChartComponent,
  SfChartOptions,
  SfChartSeriesConfig,
  SfChartSeriesType,
} from '../../../shared/sf/sf-chart/sf-chart';
import { CatalogDemoContext } from '../catalog-demo.context';

const ROWS = [
  { x: 'ม.ค.', y: 42 },
  { x: 'ก.พ.', y: 55 },
  { x: 'มี.ค.', y: 38 },
  { x: 'เม.ย.', y: 61 },
  { x: 'พ.ค.', y: 48 },
];

const SERIES_TYPES = new Set<SfChartSeriesType>(['Column', 'Line', 'Spline', 'Area', 'SplineArea']);

@Component({
  selector: 'app-catalog-chart-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfChartComponent],
  template: `<app-sf-chart [series]="series()" [options]="options()" height="280px" motion="none" />`,
})
export class ChartCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly options = computed(() => this.ctx.options() as SfChartOptions);
  protected readonly series = computed<SfChartSeriesConfig[]>(() => [
    {
      type: seriesType(this.ctx.pick('seriesType')),
      dataSource: ROWS,
      xName: 'x',
      yName: 'y',
      name: 'จำนวน',
    },
  ]);
}

function seriesType(value: string | number | boolean): SfChartSeriesType {
  return typeof value === 'string' && SERIES_TYPES.has(value as SfChartSeriesType)
    ? (value as SfChartSeriesType)
    : 'Column';
}
