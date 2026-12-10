import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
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
  imports: [SfArcGaugeComponent],
  template: `
    <app-sf-arc-gauge
      [value]="72"
      [minimum]="0"
      [maximum]="100"
      [startAngle]="200"
      [endAngle]="160"
      [ranges]="ranges"
      centerLabel="72"
      height="240px"
      [animationDuration]="animation()"
    />
  `,
})
export class SfArcGaugeCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true }) as SfCatalogToggleSource | null;
  protected readonly ranges = RANGES;
  protected readonly animation = computed(() => (catalogOn(this.ctx, 'animation', true) ? 800 : 0));
}
