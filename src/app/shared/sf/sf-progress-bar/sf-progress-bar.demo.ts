import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { type ProgressBarModel } from '@syncfusion/ej2-angular-progressbar';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SfProgressBarComponent } from './sf-progress-bar';

@Component({
  selector: 'app-catalog-progress-bar-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfProgressBarComponent],
  template: `
    <div class="stack">
      <app-sf-progress-bar
        kind="Linear"
        [value]="64"
        [secondaryProgress]="82"
        [showLabel]="true"
        tone="Success"
        [options]="options()"
      />
      <app-sf-progress-bar kind="Linear" [value]="40" [segmentCount]="8" [showLabel]="true" tone="Info" />
      <div class="row">
        <app-sf-progress-bar kind="Circular" [value]="72" [showLabel]="true" tone="Warning" />
        <app-sf-progress-bar kind="SemiCircular" [value]="55" [showLabel]="true" tone="Danger" />
      </div>
    </div>
  `,
  styles: `
    .stack { display: flex; flex-direction: column; gap: 16px; }
    .row { display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-end; }
  `,
})
export class ProgressBarCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly options = computed(() => this.ctx.options() as Partial<ProgressBarModel>);
}
