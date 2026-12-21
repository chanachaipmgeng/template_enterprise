import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MenuModel } from '@syncfusion/ej2-navigations';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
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
  imports: [SfMenuBarComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="แนวนอน">
        <app-sf-menu-bar [items]="items" motion="none" [stateMotion]="true" [options]="options()" (select)="picked.set($event.item.text ?? '')" />
        <p class="fine">เลือก: {{ picked() || 'ยังไม่เลือก' }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="แนวตั้ง">
        <div class="vertical">
          <app-sf-menu-bar [items]="vertical" orientation="Vertical" motion="none" [stateMotion]="true" />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="แฮมเบอร์เกอร์">
        <app-sf-menu-bar [items]="hamburger" [hamburgerMode]="true" title="เมนู" motion="none" />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .vertical { max-width: 240px; }
    .fine { margin: var(--space-2) 0 0; }
  `,
})
export class SfMenuBarCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly items = ITEMS;
  protected readonly vertical = prefixItems(ITEMS, 'v');
  protected readonly hamburger = prefixItems(ITEMS, 'h');
  protected readonly picked = signal('');
  protected readonly options = computed(() => this.ctx.options() as Partial<MenuModel>);
}

function prefixItems(items: readonly SfMenuItem[], prefix: string): SfMenuItem[] {
  return items.map((item) => ({
    ...item,
    id: item.id ? `${prefix}-${item.id}` : undefined,
    items: item.items ? prefixItems(item.items, prefix) : undefined,
  }));
}
