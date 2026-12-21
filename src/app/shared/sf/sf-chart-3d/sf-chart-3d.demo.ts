import { ChangeDetectionStrategy, Component, computed, inject, viewChild } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { catalogNumber, catalogOn, catalogOneOf, type SfCatalogToggleSource } from '../sf-catalog-demo';
import {
  SF_CHART3D_BAR_PROVIDERS,
  SF_CHART3D_DATALABEL_PROVIDERS,
  SF_CHART3D_EXPORT_PROVIDERS,
  SF_CHART3D_SELECTION_PROVIDERS,
  SF_CHART3D_STACK_PROVIDERS,
  SfChart3DComponent,
  type SfChart3DSeries,
  type SfChart3DSeriesType,
} from './sf-chart-3d';

const SERIES_TYPES = ['Column', 'Bar', 'StackingColumn', 'StackingBar', 'StackingColumn100', 'StackingBar100'] as const satisfies readonly SfChart3DSeriesType[];
const STACK = new Set<SfChart3DSeriesType>(['StackingColumn', 'StackingBar', 'StackingColumn100', 'StackingBar100']);

const MONTHS = [
  { x: 'ม.ค.', y: 42, y2: 28 },
  { x: 'ก.พ.', y: 48, y2: 31 },
  { x: 'มี.ค.', y: 39, y2: 36 },
  { x: 'เม.ย.', y: 55, y2: 33 },
  { x: 'พ.ค.', y: 61, y2: 44 },
  { x: 'มิ.ย.', y: 52, y2: 41 },
];

@Component({
  selector: 'app-sf-chart-3d-catalog-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfChart3DComponent, CatalogVariants, CatalogVariant],
  providers: [
    ...SF_CHART3D_BAR_PROVIDERS,
    ...SF_CHART3D_STACK_PROVIDERS,
    ...SF_CHART3D_DATALABEL_PROVIDERS,
    ...SF_CHART3D_EXPORT_PROVIDERS,
    ...SF_CHART3D_SELECTION_PROVIDERS,
  ],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ตามตัวเลือก">
        <app-sf-chart-3d
          [series]="series()"
          [rotation]="rotation()"
          [tilt]="tilt()"
          [depth]="depth()"
          [enableRotation]="rotationOn()"
          [enableExport]="exportOn()"
          height="280px"
          motion="none"
        />
        <div class="row">
          <button type="button" class="e-btn e-small e-outline" (click)="print()">พิมพ์</button>
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="แท่งแนวนอน">
        <app-sf-chart-3d
          [series]="barSeries"
          [rotation]="12"
          [tilt]="8"
          [depth]="70"
          [enableRotation]="false"
          height="240px"
          motion="none"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `.row { display: flex; gap: var(--space-2); margin-top: var(--space-2-5); }`,
})
export class SfChart3DCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true }) as SfCatalogToggleSource | null;
  private readonly chart = viewChild(SfChart3DComponent);

  protected readonly rotation = computed(() => catalogNumber(this.ctx, 'rotation', 7));
  protected readonly tilt = computed(() => catalogNumber(this.ctx, 'tilt', 10));
  protected readonly depth = computed(() => catalogNumber(this.ctx, 'depth', 100));
  protected readonly rotationOn = computed(() => catalogOn(this.ctx, 'enableRotation', true));
  protected readonly exportOn = computed(() => catalogOn(this.ctx, 'export', false));
  protected readonly barSeries: SfChart3DSeries[] = [
    { type: 'Bar', dataSource: MONTHS, xName: 'x', yName: 'y', name: 'ชุด ก', dataLabel: { visible: false } },
  ];
  protected readonly series = computed(() => {
    const type = catalogOneOf(this.ctx, 'seriesType', SERIES_TYPES, 'Column');
    const dataLabel = catalogOn(this.ctx, 'dataLabels', true) ? { visible: true } : { visible: false };
    const first: SfChart3DSeries = { type, dataSource: MONTHS, xName: 'x', yName: 'y', name: 'ชุด ก', dataLabel };
    if (!STACK.has(type)) return [first];
    return [first, { type, dataSource: MONTHS, xName: 'x', yName: 'y2', name: 'ชุด ข', dataLabel }];
  });

  protected print(): void {
    this.chart()?.print();
  }
}
