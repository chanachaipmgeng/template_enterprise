import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { catalogOn, catalogOneOf, type SfCatalogToggleSource } from '../sf-catalog-demo';
import { SfSmithChartComponent, type SfSmithPoint, type SfSmithRenderType } from './sf-smith-chart';

const RENDER_TYPES = ['Impedance', 'Admittance'] as const satisfies readonly SfSmithRenderType[];

const POINTS: SfSmithPoint[] = [
  { resistance: 50, reactance: 25, tooltip: 'จุด ก' },
  { resistance: 75, reactance: -10, tooltip: 'จุด ข' },
  { resistance: 30, reactance: 40, tooltip: 'จุด ค' },
  { resistance: 100, reactance: 5, tooltip: 'จุด ง' },
];

@Component({
  selector: 'app-sf-smith-chart-catalog-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSmithChartComponent],
  template: `
    <app-sf-smith-chart
      [points]="points"
      [renderType]="renderType()"
      [markers]="markers()"
      [dataLabels]="labels()"
      height="360px"
      motion="none"
    />
  `,
})
export class SfSmithChartCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true }) as SfCatalogToggleSource | null;
  protected readonly points = POINTS;
  protected readonly renderType = computed(() => catalogOneOf(this.ctx, 'renderType', RENDER_TYPES, 'Impedance'));
  protected readonly markers = computed(() => catalogOn(this.ctx, 'markers', true));
  protected readonly labels = computed(() => catalogOn(this.ctx, 'dataLabels', true));
}
