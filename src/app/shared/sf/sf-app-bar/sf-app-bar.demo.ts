import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { AppBarModel } from '@syncfusion/ej2-navigations';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfAppBarComponent } from './sf-app-bar';

@Component({
  selector: 'app-sf-app-bar-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfAppBarComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ตามพื้น">
        <app-sf-app-bar colorMode="Inherit" [isSticky]="false" motion="none" [options]="options()">
          <span leading class="mark">ES</span>
          <strong>แคตตาล็อก</strong>
          <button trailing type="button" class="e-btn e-flat e-small">ธีม</button>
        </app-sf-app-bar>
      </app-catalog-variant>
      <app-catalog-variant label="สีหลัก">
        <app-sf-app-bar colorMode="Primary" mode="Regular" [isSticky]="false" motion="none">
          <span leading class="mark">ES</span>
          <strong>แคตตาล็อก</strong>
          <button trailing type="button" class="e-btn e-flat e-small">ธีม</button>
        </app-sf-app-bar>
      </app-catalog-variant>
      <app-catalog-variant label="แถบหนา">
        <app-sf-app-bar colorMode="Dark" mode="Prominent" [isSticky]="false" motion="none">
          <span leading class="mark">ES</span>
          <strong>แคตตาล็อก</strong>
          <button trailing type="button" class="e-btn e-flat e-small">ธีม</button>
        </app-sf-app-bar>
      </app-catalog-variant>
      <app-catalog-variant label="แถบแน่น">
        <app-sf-app-bar colorMode="Inherit" mode="Dense" [isSticky]="false" motion="none">
          <span leading class="mark">ES</span>
          <strong>แคตตาล็อก</strong>
          <button trailing type="button" class="e-btn e-flat e-small">ธีม</button>
        </app-sf-app-bar>
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .mark {
      display: inline-grid;
      place-items: center;
      width: 28px;
      height: 28px;
      border-radius: var(--radius-xs);
      background: var(--primary-bright);
      color: var(--on-primary);
      font-size: var(--text-xs);
      font-weight: 700;
    }
  `,
})
export class SfAppBarCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly options = computed(() => this.ctx.options() as Partial<AppBarModel>);
}
