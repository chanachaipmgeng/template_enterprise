import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { type RangeModel } from '@syncfusion/ej2-angular-lineargauge';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { catalogOn, catalogOneOf, type SfCatalogToggleSource } from '../sf-catalog-demo';
import {
  SF_LINEAR_GAUGE_EXPORT_PROVIDERS,
  SF_LINEAR_GAUGE_TOOLTIP_PROVIDERS,
  SfLinearGaugeComponent,
  type SfLinearOrientation,
  type SfLinearPointerType,
} from './sf-linear-gauge';

const ORIENTATION = ['Horizontal', 'Vertical'] as const satisfies readonly SfLinearOrientation[];
const POINTER_TYPES = ['Bar', 'Marker'] as const satisfies readonly SfLinearPointerType[];

const RANGES: RangeModel[] = [
  { start: 0, end: 40 },
  { start: 40, end: 70 },
  { start: 70, end: 100 },
];

const ANNOTATIONS = [{ content: '58', axisValue: 58, zIndex: '1' }];

@Component({
  selector: 'app-sf-linear-gauge-catalog-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfLinearGaugeComponent],
  providers: [...SF_LINEAR_GAUGE_TOOLTIP_PROVIDERS, ...SF_LINEAR_GAUGE_EXPORT_PROVIDERS],
  template: `
    <app-sf-linear-gauge
      [value]="58"
      [minimum]="0"
      [maximum]="100"
      [orientation]="orientation()"
      [pointerType]="pointerType()"
      [ranges]="ranges"
      [annotations]="annotations"
      [dragPointer]="drag()"
      [height]="orientation() === 'Vertical' ? '280px' : '140px'"
    />
  `,
})
export class SfLinearGaugeCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true }) as SfCatalogToggleSource | null;
  protected readonly ranges = RANGES;
  protected readonly annotations = ANNOTATIONS;
  protected readonly orientation = computed(() => catalogOneOf(this.ctx, 'orientation', ORIENTATION, 'Horizontal'));
  protected readonly pointerType = computed(() => catalogOneOf(this.ctx, 'pointerType', POINTER_TYPES, 'Bar'));
  protected readonly drag = computed(() => catalogOn(this.ctx, 'dragPointer', false));
}
