import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MenuModel } from '@syncfusion/ej2-navigations';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SfMenuBarComponent, SfMenuItem } from './sf-menu-bar';

const ITEMS: SfMenuItem[] = [
  {
    id: 'file',
    text: 'ไฟล์',
    items: [
      { id: 'new', text: 'สร้างใหม่', iconCss: 'e-icons e-plus' },
      { id: 'open', text: 'เปิด', iconCss: 'e-icons e-folder-open' },
      { separator: true },
      { id: 'close', text: 'ปิด' },
    ],
  },
  {
    id: 'edit',
    text: 'แก้ไข',
    items: [
      { id: 'cut', text: 'ตัด', iconCss: 'e-icons e-cut' },
      { id: 'copy', text: 'คัดลอก', iconCss: 'e-icons e-copy' },
      { id: 'paste', text: 'วาง', iconCss: 'e-icons e-paste' },
    ],
  },
  { id: 'view', text: 'มุมมอง' },
];

@Component({
  selector: 'app-sf-menu-bar-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfMenuBarComponent],
  template: `
    <app-sf-menu-bar [items]="items" motion="none" [stateMotion]="true" [options]="options()" (select)="picked.set($event.item.text ?? '')" />
    <p class="fine">เลือก: {{ picked() || 'ยังไม่เลือก' }}</p>
  `,
  styles: `
    .fine { margin: 8px 0 0; }
  `,
})
export class SfMenuBarCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly items = ITEMS;
  protected readonly picked = signal('');
  protected readonly options = computed(() => this.ctx.options() as Partial<MenuModel>);
}
