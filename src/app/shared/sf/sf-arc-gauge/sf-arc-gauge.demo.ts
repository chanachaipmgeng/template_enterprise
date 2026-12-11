import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { catalogOn, type SfCatalogToggleSource } from '../sf-catalog-demo';
import { SfArcGaugeComponent, type SfArcGaugeRange } from './sf-arc-gauge';

const RANGES: SfArcGaugeRange[] = [
  { start: 0, end: 40 },
  { start: 40, end: 70 },
  { start: 70, end: 100 },
];

@Component({
  selector: 'app-sf-arc-gauge-catalog-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfArcGaugeComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants layout="row">
      <app-catalog-variant label="ตามตัวเลือก">
        <app-sf-arc-gauge
          [value]="72"
          [minimum]="0"
          [maximum]="100"
          [startAngle]="200"
          [endAngle]="160"
          [ranges]="ranges"
          centerLabel="72"
          height="200px"
          [animationDuration]="animation()"
        />
      </app-catalog-variant>
      <app-catalog-variant label="ไม่มีช่วง">
        <app-sf-arc-gauge
          [value]="40"
          [minimum]="0"
          [maximum]="100"
          [startAngle]="200"
          [endAngle]="160"
          [ranges]="bareRanges"
          centerLabel="40"
          height="180px"
          [animationDuration]="0"
        />
      </app-catalog-variant>
      <app-catalog-variant label="ครึ่งวง">
        <app-sf-arc-gauge
          [value]="55"
          [minimum]="0"
          [maximum]="100"
          [startAngle]="180"
          [endAngle]="0"
          [ranges]="ranges"
          centerLabel="55"
          height="180px"
          [animationDuration]="0"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
})
export class SfArcGaugeCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true }) as SfCatalogToggleSource | null;
  protected readonly ranges = RANGES;
  protected readonly bareRanges: SfArcGaugeRange[] = [];
  protected readonly animation = computed(() => (catalogOn(this.ctx, 'animation', true) ? 800 : 0));
}
