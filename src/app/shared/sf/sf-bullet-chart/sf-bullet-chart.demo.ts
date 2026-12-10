import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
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
  imports: [SfBulletChartComponent],
  template: `
    <app-sf-bullet-chart
      [data]="rows"
      [ranges]="ranges"
      [orientation]="orientation()"
      [minimum]="0"
      [maximum]="100"
      title="ความคืบหน้า"
      height="160px"
      motion="none"
    />
  `,
})
export class SfBulletChartCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true }) as SfCatalogToggleSource | null;
  protected readonly rows = ROWS;
  protected readonly ranges = RANGES;
  protected readonly orientation = computed(() => catalogOneOf(this.ctx, 'orientation', ORIENTATION, 'Horizontal'));
}
