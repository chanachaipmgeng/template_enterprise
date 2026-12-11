import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { type ProgressBarModel } from '@syncfusion/ej2-angular-progressbar';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfProgressBarComponent } from './sf-progress-bar';

@Component({
  selector: 'app-catalog-progress-bar-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfProgressBarComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="เส้นตรง · บัฟเฟอร์">
        <app-sf-progress-bar
          kind="Linear"
          [value]="64"
          [secondaryProgress]="82"
          [showLabel]="true"
          tone="Success"
          [options]="options()"
        />
      </app-catalog-variant>
      <app-catalog-variant label="เส้นตรง · เป็นช่วง">
        <app-sf-progress-bar kind="Linear" [value]="40" [segmentCount]="8" [showLabel]="true" tone="Info" />
      </app-catalog-variant>
      <app-catalog-variant label="วงกลม">
        <app-sf-progress-bar kind="Circular" [value]="72" [showLabel]="true" tone="Warning" />
      </app-catalog-variant>
      <app-catalog-variant label="ครึ่งวง">
        <app-sf-progress-bar kind="SemiCircular" [value]="55" [showLabel]="true" tone="Danger" />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
})
export class ProgressBarCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly options = computed(() => this.ctx.options() as Partial<ProgressBarModel>);
}
