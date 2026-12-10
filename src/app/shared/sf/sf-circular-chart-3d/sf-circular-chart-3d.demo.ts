import { ChangeDetectionStrategy, Component, computed, inject, viewChild } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { catalogNumber, catalogOn, catalogPick, type SfCatalogToggleSource } from '../sf-catalog-demo';
import {
  SF_CIRCULAR_CHART3D_DATALABEL_PROVIDERS,
  SF_CIRCULAR_CHART3D_EXPORT_PROVIDERS,
  SF_CIRCULAR_CHART3D_SELECTION_PROVIDERS,
  SfCircularChart3DComponent,
} from './sf-circular-chart-3d';

const SLICES = [
  { x: 'ร่าง', y: 18 },
  { x: 'กำลังทำ', y: 12 },
  { x: 'รอตรวจ', y: 7 },
  { x: 'เสร็จ', y: 9 },
];

@Component({
  selector: 'app-sf-circular-chart-3d-catalog-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfCircularChart3DComponent],
  providers: [
    ...SF_CIRCULAR_CHART3D_DATALABEL_PROVIDERS,
    ...SF_CIRCULAR_CHART3D_EXPORT_PROVIDERS,
    ...SF_CIRCULAR_CHART3D_SELECTION_PROVIDERS,
  ],
  template: `
    <app-sf-circular-chart-3d
      [data]="slices"
      [innerRadius]="innerRadius()"
      [explode]="explode()"
      [tilt]="tilt()"
      [rotation]="rotation()"
      [depth]="depth()"
      [enableRotation]="rotationOn()"
      [dataLabels]="labels()"
      height="320px"
      motion="none"
    />
    <div class="row">
      <button type="button" class="e-btn e-small e-outline" (click)="print()">พิมพ์</button>
    </div>
  `,
  styles: `.row { display: flex; gap: 8px; margin-top: 10px; }`,
})
export class SfCircularChart3DCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true }) as SfCatalogToggleSource | null;
  private readonly chart = viewChild(SfCircularChart3DComponent);
  protected readonly slices = SLICES;
  protected readonly innerRadius = computed(() => {
    const value = catalogPick(this.ctx, 'innerRadius', '40%');
    return value.endsWith('%') ? value : '40%';
  });
  protected readonly explode = computed(() => catalogOn(this.ctx, 'explode', false));
  protected readonly tilt = computed(() => catalogNumber(this.ctx, 'tilt', 10));
  protected readonly rotation = computed(() => catalogNumber(this.ctx, 'rotation', 0));
  protected readonly depth = computed(() => catalogNumber(this.ctx, 'depth', 50));
  protected readonly rotationOn = computed(() => catalogOn(this.ctx, 'enableRotation', true));
  protected readonly labels = computed(() => catalogOn(this.ctx, 'dataLabels', true));

  protected print(): void {
    this.chart()?.print();
  }
}
