import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { AppBarModel } from '@syncfusion/ej2-navigations';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SfAppBarComponent } from './sf-app-bar';

@Component({
  selector: 'app-sf-app-bar-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfAppBarComponent],
  template: `
    <app-sf-app-bar colorMode="Inherit" [isSticky]="false" motion="none" [options]="options()">
      <span leading class="mark">ES</span>
      <strong>แคตตาล็อก</strong>
      <button trailing type="button" class="e-btn e-flat e-small">ธีม</button>
    </app-sf-app-bar>
  `,
  styles: `
    .mark {
      display: inline-grid;
      place-items: center;
      width: 28px;
      height: 28px;
      border-radius: 8px;
      background: var(--primary-bright);
      color: #fff;
      font-size: 11px;
      font-weight: 700;
    }
  `,
})
export class SfAppBarCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly options = computed(() => this.ctx.options() as Partial<AppBarModel>);
}
