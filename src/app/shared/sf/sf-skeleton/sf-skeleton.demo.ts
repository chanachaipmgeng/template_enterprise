import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { type SkeletonModel } from '@syncfusion/ej2-angular-notifications';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfSkeletonComponent } from './sf-skeleton';

@Component({
  selector: 'app-catalog-skeleton-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSkeletonComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ข้อความ">
        <div class="stack">
          <app-sf-skeleton shape="Text" label="กำลังโหลด" [options]="options()" />
          <app-sf-skeleton shape="Text" width="70%" label="กำลังโหลด" />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="วงกลม">
        <app-sf-skeleton class="shape" shape="Circle" label="กำลังโหลด" />
      </app-catalog-variant>
      <app-catalog-variant label="สี่เหลี่ยมจัตุรัส">
        <app-sf-skeleton class="shape" shape="Square" label="กำลังโหลด" />
      </app-catalog-variant>
      <app-catalog-variant label="สี่เหลี่ยมผืนผ้า · จาง">
        <app-sf-skeleton shape="Rectangle" width="100%" height="72px" shimmerEffect="Fade" label="กำลังโหลด" />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .stack { display: flex; flex-direction: column; gap: var(--space-3); }
    .shape { width: 48px; }
  `,
})
export class SkeletonCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly options = computed(() => this.ctx.options() as Partial<SkeletonModel>);
}
