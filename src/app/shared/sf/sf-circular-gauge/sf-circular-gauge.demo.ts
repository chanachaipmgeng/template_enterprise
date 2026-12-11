import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { type CircularGaugeModel, type RangeModel } from '@syncfusion/ej2-angular-circulargauge';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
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
  imports: [SfCircularGaugeComponent, CatalogVariants, CatalogVariant],
  providers: [
    ...SF_CIRCULAR_GAUGE_TOOLTIP_PROVIDERS,
    ...SF_CIRCULAR_GAUGE_LEGEND_PROVIDERS,
    ...SF_CIRCULAR_GAUGE_EXPORT_PROVIDERS,
  ],
  template: `
    <app-catalog-variants layout="row">
      <app-catalog-variant label="ตามตัวเลือก">
        <app-sf-circular-gauge
          [value]="64"
          [minimum]="0"
          [maximum]="100"
          [pointerType]="pointerType()"
          [ranges]="ranges"
          [annotations]="annotations"
          [dragPointer]="drag()"
          [options]="options()"
          height="220px"
        />
      </app-catalog-variant>
      <app-catalog-variant label="มาร์กเกอร์">
        <app-sf-circular-gauge
          [value]="42"
          [minimum]="0"
          [maximum]="100"
          pointerType="Marker"
          [ranges]="ranges"
          [annotations]="markerNote"
          [dragPointer]="false"
          [animationDuration]="0"
          height="220px"
        />
      </app-catalog-variant>
      <app-catalog-variant label="แท่งช่วง">
        <app-sf-circular-gauge
          [value]="88"
          [minimum]="0"
          [maximum]="100"
          pointerType="RangeBar"
          [ranges]="ranges"
          [annotations]="rangeNote"
          [dragPointer]="false"
          [animationDuration]="0"
          height="220px"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
})
export class SfCircularGaugeCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true }) as SfCatalogToggleSource | null;
  protected readonly ranges = RANGES;
  protected readonly annotations = ANNOTATIONS;
  protected readonly markerNote = [{ content: '42', angle: 0, radius: '0%', zIndex: '1' }];
  protected readonly rangeNote = [{ content: '88', angle: 0, radius: '0%', zIndex: '1' }];
  protected readonly pointerType = computed(() => catalogOneOf(this.ctx, 'pointerType', POINTER_TYPES, 'Needle'));
  protected readonly drag = computed(() => catalogOn(this.ctx, 'dragPointer', false));
  protected readonly options = computed<Partial<CircularGaugeModel>>(() => ({
    legendSettings: { visible: catalogOn(this.ctx, 'legend', true) },
    tooltip: { enable: catalogOn(this.ctx, 'tooltip', true) },
  }));
}
