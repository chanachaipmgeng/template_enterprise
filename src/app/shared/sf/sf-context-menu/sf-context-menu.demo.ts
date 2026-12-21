import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ContextMenuModel } from '@syncfusion/ej2-navigations';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfContextMenuComponent, SfMenuItem } from './sf-context-menu';

const ITEMS: SfMenuItem[] = [
  { id: 'open', text: 'เปิด', iconCss: 'e-icons e-folder-open' },
  { id: 'edit', text: 'แก้ไข', iconCss: 'e-icons e-edit' },
  {
    id: 'share',
    text: 'แชร์',
    iconCss: 'e-icons e-people',
    items: [
      { id: 'link', text: 'คัดลอกลิงก์' },
      { id: 'mail', text: 'ส่งอีเมล' },
    ],
  },
  { separator: true },
  { id: 'remove', text: 'นำออก', iconCss: 'e-icons e-trash' },
];

const CLICK_ITEMS: SfMenuItem[] = [
  { id: 'click-open', text: 'เปิด', iconCss: 'e-icons e-folder-open' },
  { id: 'click-edit', text: 'แก้ไข', iconCss: 'e-icons e-edit' },
  { separator: true },
  { id: 'click-remove', text: 'นำออก', iconCss: 'e-icons e-trash' },
];

const SHORT_ITEMS: SfMenuItem[] = [
  { id: 'pin', text: 'ปักหมุด', iconCss: 'e-icons e-star-filled' },
  { id: 'copy-name', text: 'คัดลอกชื่อ', iconCss: 'e-icons e-copy' },
];

@Component({
  selector: 'app-sf-context-menu-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfContextMenuComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="คลิกขวา">
        <div id="sf-context-demo" class="surface">คลิกขวาที่พื้นนี้</div>
        <app-sf-context-menu
          target="#sf-context-demo"
          [items]="items"
          [options]="options()"
          (select)="picked.set($event.item.text ?? '')"
        />
        <p class="fine">เลือก: {{ picked() || 'ยังไม่เลือก' }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="คลิกซ้าย">
        <div id="sf-context-click" class="surface">คลิกที่พื้นนี้</div>
        <app-sf-context-menu target="#sf-context-click" [items]="clickItems" [showItemOnClick]="true" />
      </app-catalog-variant>
      <app-catalog-variant label="รายการสั้น">
        <div id="sf-context-short" class="surface">คลิกขวาเพื่อเมนูสั้น</div>
        <app-sf-context-menu target="#sf-context-short" [items]="shortItems" />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .surface {
      padding: 28px var(--space-4);
      border: 1px dashed var(--border-glass);
      border-radius: var(--radius-md);
      text-align: center;
    }
    .fine { margin: var(--space-2) 0 0; }
  `,
})
export class SfContextMenuCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly items = ITEMS;
  protected readonly clickItems = CLICK_ITEMS;
  protected readonly shortItems = SHORT_ITEMS;
  protected readonly picked = signal('');
  protected readonly options = computed(() => this.ctx.options() as Partial<ContextMenuModel>);
}
