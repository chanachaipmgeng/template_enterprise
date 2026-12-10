import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SfFabComponent, type SfFabOptions } from './sf-fab';

@Component({
  selector: 'app-catalog-fab-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfFabComponent],
  template: `
    <app-sf-fab content="เพิ่ม" iconCss="e-icons e-plus" position="BottomRight" [options]="options()" />
  `,
})
export class FabCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly options = computed(() => this.ctx.options() as SfFabOptions);
}
