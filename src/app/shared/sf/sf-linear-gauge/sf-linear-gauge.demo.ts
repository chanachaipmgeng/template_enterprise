import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { type RangeModel } from '@syncfusion/ej2-angular-lineargauge';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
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
  imports: [SfLinearGaugeComponent, CatalogVariants, CatalogVariant],
  providers: [...SF_LINEAR_GAUGE_TOOLTIP_PROVIDERS, ...SF_LINEAR_GAUGE_EXPORT_PROVIDERS],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ตามตัวเลือก">
        <app-sf-linear-gauge
          [value]="58"
          [minimum]="0"
          [maximum]="100"
          [orientation]="orientation()"
          [pointerType]="pointerType()"
          [ranges]="ranges"
          [annotations]="annotations"
          [dragPointer]="drag()"
          [height]="orientation() === 'Vertical' ? '240px' : '120px'"
        />
      </app-catalog-variant>
      <app-catalog-variant label="แนวตั้ง">
        <app-sf-linear-gauge
          [value]="58"
          [minimum]="0"
          [maximum]="100"
          orientation="Vertical"
          pointerType="Bar"
          [ranges]="ranges"
          [annotations]="annotations"
          [dragPointer]="false"
          [animationDuration]="0"
          height="220px"
        />
      </app-catalog-variant>
      <app-catalog-variant label="มาร์กเกอร์">
        <app-sf-linear-gauge
          [value]="76"
          [minimum]="0"
          [maximum]="100"
          orientation="Horizontal"
          pointerType="Marker"
          [ranges]="ranges"
          [annotations]="markerNote"
          [dragPointer]="false"
          [animationDuration]="0"
          height="120px"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
})
export class SfLinearGaugeCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true }) as SfCatalogToggleSource | null;
  protected readonly ranges = RANGES;
  protected readonly annotations = ANNOTATIONS;
  protected readonly markerNote = [{ content: '76', axisValue: 76, zIndex: '1' }];
  protected readonly orientation = computed(() => catalogOneOf(this.ctx, 'orientation', ORIENTATION, 'Horizontal'));
  protected readonly pointerType = computed(() => catalogOneOf(this.ctx, 'pointerType', POINTER_TYPES, 'Bar'));
  protected readonly drag = computed(() => catalogOn(this.ctx, 'dragPointer', false));
}
