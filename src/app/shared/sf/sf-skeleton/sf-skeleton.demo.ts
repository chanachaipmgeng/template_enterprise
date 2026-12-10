import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { type SkeletonModel } from '@syncfusion/ej2-angular-notifications';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SfSkeletonComponent } from './sf-skeleton';

@Component({
  selector: 'app-catalog-skeleton-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSkeletonComponent],
  template: `
    <div class="stack">
      <app-sf-skeleton shape="Text" label="กำลังโหลด" [options]="options()" />
      <app-sf-skeleton shape="Text" width="70%" label="กำลังโหลด" />
      <div class="row">
        <app-sf-skeleton class="shape" shape="Circle" label="กำลังโหลด" />
        <app-sf-skeleton class="shape" shape="Square" label="กำลังโหลด" />
      </div>
      <app-sf-skeleton shape="Rectangle" width="100%" height="72px" shimmerEffect="Fade" label="กำลังโหลด" />
    </div>
  `,
  styles: `
    .stack { display: flex; flex-direction: column; gap: 12px; }
    .row { display: flex; gap: 16px; align-items: center; }
    .shape { width: 48px; }
  `,
})
export class SkeletonCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly options = computed(() => this.ctx.options() as Partial<SkeletonModel>);
}
