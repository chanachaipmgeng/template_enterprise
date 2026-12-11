import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { catalogOneOf, type SfCatalogToggleSource } from '../sf-catalog-demo';
import { SfBulletChartComponent, type SfBulletRange, type SfBulletRow } from './sf-bullet-chart';

const ORIENTATION = ['Horizontal', 'Vertical'] as const;

const ROWS: SfBulletRow[] = [
  { value: 72, target: 80, category: 'เอกสาร' },
  { value: 54, target: 70, category: 'รายงาน' },
];

const RANGES: SfBulletRange[] = [
  { end: 40, name: 'ต่ำ' },
  { end: 70, name: 'กลาง' },
  { end: 100, name: 'สูง' },
];

@Component({
  selector: 'app-sf-bullet-chart-catalog-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfBulletChartComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ตามตัวเลือก">
        <app-sf-bullet-chart
          [data]="rows"
          [ranges]="ranges"
          [orientation]="orientation()"
          [minimum]="0"
          [maximum]="100"
          title="ความคืบหน้า"
          height="140px"
          motion="none"
        />
      </app-catalog-variant>
      <app-catalog-variant label="แนวตั้ง">
        <app-sf-bullet-chart
          [data]="rows"
          [ranges]="ranges"
          orientation="Vertical"
          [minimum]="0"
          [maximum]="100"
          title="ความคืบหน้า"
          height="220px"
          motion="none"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
})
export class SfBulletChartCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true }) as SfCatalogToggleSource | null;
  protected readonly rows = ROWS;
  protected readonly ranges = RANGES;
  protected readonly orientation = computed(() => catalogOneOf(this.ctx, 'orientation', ORIENTATION, 'Horizontal'));
}
