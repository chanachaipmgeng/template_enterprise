import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { SfTooltipComponent, SfTooltipPosition } from '../../../shared/sf/sf-tooltip/sf-tooltip';
import { CatalogDemoContext } from '../catalog-demo.context';

const POSITIONS = new Set<SfTooltipPosition>(['TopCenter', 'BottomCenter', 'LeftCenter', 'RightCenter']);

@Component({
  selector: 'app-catalog-tooltip-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfTooltipComponent],
  template: `
    <app-sf-tooltip content="คำอธิบายสั้น ๆ ของปุ่มนี้" [position]="position()">
      <button type="button" class="e-btn">ชี้เพื่อดูคำใบ้</button>
    </app-sf-tooltip>
  `,
})
export class TooltipCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly position = computed(() => positionOf(this.ctx.pick('position')));
}

function positionOf(value: string | number | boolean): SfTooltipPosition {
  return typeof value === 'string' && POSITIONS.has(value as SfTooltipPosition)
    ? (value as SfTooltipPosition)
    : 'BottomCenter';
}
