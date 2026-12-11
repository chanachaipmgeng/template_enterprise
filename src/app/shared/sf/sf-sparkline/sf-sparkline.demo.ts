import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { catalogOn, catalogOneOf, type SfCatalogToggleSource } from '../sf-catalog-demo';
import { SfSparklineComponent, type SfSparklineRangeBand, type SfSparklineType } from './sf-sparkline';

const TYPES = ['Line', 'Area', 'Column', 'WinLoss', 'Pie'] as const satisfies readonly SfSparklineType[];

const VALUES = [18, 22, 19, 28, 31, 27, 36, 33, 41, 38, 44, 40];
const WIN_LOSS = [1, -1, 1, 1, -1, -1, 1, 1, -1, 1];

const BAND: SfSparklineRangeBand = { start: 24, end: 36, opacity: 0.18 };

@Component({
  selector: 'app-sf-sparkline-catalog-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSparklineComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants layout="row">
      <app-catalog-variant label="ตามตัวเลือก">
        <app-sf-sparkline
          [data]="values"
          [type]="type()"
          [markers]="markers()"
          [rangeBand]="band()"
          [tooltip]="tooltip()"
          height="64px"
          motion="none"
        />
      </app-catalog-variant>
      <app-catalog-variant label="คอลัมน์">
        <app-sf-sparkline
          [data]="values"
          type="Column"
          [markers]="false"
          [rangeBand]="null"
          [tooltip]="true"
          height="64px"
          motion="none"
        />
      </app-catalog-variant>
      <app-catalog-variant label="ชนะแพ้">
        <app-sf-sparkline
          [data]="winLoss"
          type="WinLoss"
          [markers]="false"
          [rangeBand]="null"
          [tooltip]="true"
          height="64px"
          motion="none"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
})
export class SfSparklineCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true }) as SfCatalogToggleSource | null;
  protected readonly values = VALUES;
  protected readonly winLoss = WIN_LOSS;
  protected readonly type = computed(() => catalogOneOf(this.ctx, 'seriesType', TYPES, 'Area'));
  protected readonly markers = computed(() => catalogOn(this.ctx, 'markers', true));
  protected readonly tooltip = computed(() => catalogOn(this.ctx, 'tooltip', true));
  protected readonly band = computed(() => (catalogOn(this.ctx, 'rangeBand', true) ? BAND : null));
}
