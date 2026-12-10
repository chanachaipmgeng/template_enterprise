import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { type CircularGaugeModel, type RangeModel } from '@syncfusion/ej2-angular-circulargauge';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { catalogOn, catalogOneOf, type SfCatalogToggleSource } from '../sf-catalog-demo';
import {
  SF_CIRCULAR_GAUGE_EXPORT_PROVIDERS,
  SF_CIRCULAR_GAUGE_LEGEND_PROVIDERS,
  SF_CIRCULAR_GAUGE_TOOLTIP_PROVIDERS,
  SfCircularGaugeComponent,
  type SfCircularPointerType,
} from './sf-circular-gauge';

const POINTER_TYPES = ['Needle', 'Marker', 'RangeBar'] as const satisfies readonly SfCircularPointerType[];

const RANGES: RangeModel[] = [
  { start: 0, end: 40 },
  { start: 40, end: 70 },
  { start: 70, end: 100 },
];

const ANNOTATIONS = [{ content: '64', angle: 0, radius: '0%', zIndex: '1' }];

@Component({
  selector: 'app-sf-circular-gauge-catalog-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfCircularGaugeComponent],
  providers: [
    ...SF_CIRCULAR_GAUGE_TOOLTIP_PROVIDERS,
    ...SF_CIRCULAR_GAUGE_LEGEND_PROVIDERS,
    ...SF_CIRCULAR_GAUGE_EXPORT_PROVIDERS,
  ],
  template: `
    <app-sf-circular-gauge
      [value]="64"
      [minimum]="0"
      [maximum]="100"
      [pointerType]="pointerType()"
      [ranges]="ranges"
      [annotations]="annotations"
      [dragPointer]="drag()"
      [options]="options()"
      height="280px"
    />
  `,
})
export class SfCircularGaugeCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true }) as SfCatalogToggleSource | null;
  protected readonly ranges = RANGES;
  protected readonly annotations = ANNOTATIONS;
  protected readonly pointerType = computed(() => catalogOneOf(this.ctx, 'pointerType', POINTER_TYPES, 'Needle'));
  protected readonly drag = computed(() => catalogOn(this.ctx, 'dragPointer', false));
  protected readonly options = computed<Partial<CircularGaugeModel>>(() => ({
    legendSettings: { visible: catalogOn(this.ctx, 'legend', true) },
    tooltip: { enable: catalogOn(this.ctx, 'tooltip', true) },
  }));
}
