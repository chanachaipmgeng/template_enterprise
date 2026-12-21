import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfTooltipComponent, type SfTooltipOptions } from './sf-tooltip';

const POSITIONS = ['TopCenter', 'BottomCenter', 'LeftCenter', 'RightCenter'] as const;
const OPENS = ['Auto', 'Hover', 'Click', 'Focus', 'Custom'] as const;

@Component({
  selector: 'app-catalog-tooltip-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfTooltipComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ตามตัวเลือก">
        <div class="row">
          <app-sf-tooltip
            content="คำอธิบายสั้น ๆ ของปุ่มนี้"
            [position]="position()"
            [opensOn]="opensOn()"
            [sticky]="sticky()"
            [followCursor]="followCursor()"
            [options]="options()"
          >
            <button type="button" class="e-btn">ชี้เพื่อดูคำใบ้</button>
          </app-sf-tooltip>
          <app-sf-tooltip [contentTemplate]="tipTpl" [position]="position()" [opensOn]="opensOn()" [options]="options()">
            <button type="button" class="e-btn">ชี้เพื่อดูเทมเพลต</button>
          </app-sf-tooltip>
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="ด้านบน">
        <div class="slot">
          <app-sf-tooltip content="คำใบ้อยู่เหนือปุ่ม" position="TopCenter" opensOn="Hover">
            <button type="button" class="e-btn">ชี้ด้านบน</button>
          </app-sf-tooltip>
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="ด้านซ้าย">
        <div class="slot">
          <app-sf-tooltip content="คำใบ้อยู่ทางซ้าย" position="LeftCenter" opensOn="Hover">
            <button type="button" class="e-btn">ชี้ด้านซ้าย</button>
          </app-sf-tooltip>
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="ด้านขวา">
        <div class="slot">
          <app-sf-tooltip content="คำใบ้อยู่ทางขวา" position="RightCenter" opensOn="Hover">
            <button type="button" class="e-btn">ชี้ด้านขวา</button>
          </app-sf-tooltip>
        </div>
      </app-catalog-variant>
    </app-catalog-variants>
    <ng-template #tipTpl>
      <strong>คำใบ้</strong>
      <div>เนื้อหาจากเทมเพลต</div>
    </ng-template>
  `,
  styles: `
    .row { display: flex; flex-wrap: wrap; gap: var(--space-3); }
    .slot { padding: var(--space-2) 72px; }
  `,
})
export class TooltipCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly options = computed(() => this.ctx.options() as SfTooltipOptions);
  protected readonly position = computed(() => oneOf(this.ctx.pick('position'), POSITIONS, 'BottomCenter'));
  protected readonly opensOn = computed(() => oneOf(this.ctx.pick('opensOn'), OPENS, 'Hover'));
  protected readonly sticky = computed(() => this.ctx.on('sticky'));
  protected readonly followCursor = computed(() => this.ctx.on('followCursor'));
}

function oneOf<T extends string>(value: string | number | boolean, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}
