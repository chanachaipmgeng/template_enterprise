import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfFabComponent, type SfFabOptions } from './sf-fab';

@Component({
  selector: 'app-catalog-fab-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfFabComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants layout="row">
      <app-catalog-variant label="หลัก">
        <app-sf-fab content="เพิ่ม" iconCss="e-icons e-plus" position="BottomRight" [options]="options()" />
      </app-catalog-variant>
      <app-catalog-variant label="มุมซ้ายบน">
        <app-sf-fab
          content="ร่าง"
          iconCss="e-icons e-edit"
          position="TopLeft"
          variant="outline"
          [isPrimary]="false"
        />
      </app-catalog-variant>
      <app-catalog-variant label="ไอคอนอย่างเดียว">
        <app-sf-fab iconCss="e-icons e-plus" position="BottomCenter" />
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <app-sf-fab content="เพิ่ม" iconCss="e-icons e-plus" position="BottomLeft" [disabled]="true" />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
})
export class FabCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly options = computed(() => this.ctx.options() as SfFabOptions);
}
