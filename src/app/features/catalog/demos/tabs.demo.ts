import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TabModel } from '@syncfusion/ej2-navigations';
import { SfTabsComponent } from '../../../shared/sf/sf-tabs/sf-tabs';
import { CatalogDemoContext } from '../catalog-demo.context';

@Component({
  selector: 'app-catalog-tabs-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfTabsComponent],
  template: `
    <app-sf-tabs
      [tabs]="tabs"
      [selected]="index()"
      motion="none"
      [stateMotion]="true"
      [options]="options()"
      (selectedChange)="index.set($event)"
    />
    <p class="fine">แท็บที่เลือก: {{ tabs[index()] }}</p>
  `,
  styles: `
    .fine { margin: 8px 0 0; }
  `,
})
export class TabsCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly tabs = ['ร่าง', 'ตรวจทาน', 'เสร็จ'];
  protected readonly index = signal(0);
  protected readonly options = computed(() => this.ctx.options() as Partial<TabModel>);
}
