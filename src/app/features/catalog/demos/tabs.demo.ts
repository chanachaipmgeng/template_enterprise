import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TabModel } from '@syncfusion/ej2-navigations';
import { SfTabItem, SfTabsComponent } from '../../../shared/sf/sf-tabs/sf-tabs';
import { CatalogDemoContext } from '../../../shared/sf/catalog-demo/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../shared/sf/catalog-demo/catalog-variants';

const SIDE: SfTabItem[] = [
  { id: 'side-draft', text: 'ร่าง', content: 'รายการที่ยังไม่ส่ง' },
  { id: 'side-review', text: 'ตรวจทาน', content: 'รอผู้ตรวจ' },
  { id: 'side-done', text: 'เสร็จ', content: 'ปิดงานแล้ว' },
];

const BOTTOM: SfTabItem[] = [
  { id: 'bottom-draft', text: 'ร่าง', content: 'รายการที่ยังไม่ส่ง' },
  { id: 'bottom-review', text: 'ตรวจทาน', content: 'รอผู้ตรวจ' },
  { id: 'bottom-done', text: 'เสร็จ', content: 'ปิดงานแล้ว' },
];

@Component({
  selector: 'app-catalog-tabs-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfTabsComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ด้านบน">
        <app-sf-tabs
          [tabs]="tabs"
          [selected]="index()"
          motion="none"
          [stateMotion]="true"
          [options]="options()"
          (selectedChange)="index.set($event)"
        />
        <p class="fine">แท็บที่เลือก: {{ tabs[index()] }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="ด้านซ้าย">
        <app-sf-tabs [items]="side" [selected]="sideIndex()" headerPlacement="Left" height="160px" motion="none" (selectedChange)="sideIndex.set($event)" />
      </app-catalog-variant>
      <app-catalog-variant label="ด้านล่าง">
        <app-sf-tabs [items]="bottom" [selected]="bottomIndex()" headerPlacement="Bottom" height="140px" motion="none" (selectedChange)="bottomIndex.set($event)" />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .fine { margin: var(--space-2) 0 0; }
  `,
})
export class TabsCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly tabs = ['ร่าง', 'ตรวจทาน', 'เสร็จ'];
  protected readonly side = SIDE;
  protected readonly bottom = BOTTOM;
  protected readonly index = signal(0);
  protected readonly sideIndex = signal(0);
  protected readonly bottomIndex = signal(0);
  protected readonly options = computed(() => this.ctx.options() as Partial<TabModel>);
}
