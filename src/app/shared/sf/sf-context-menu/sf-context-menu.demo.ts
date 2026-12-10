import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ContextMenuModel } from '@syncfusion/ej2-navigations';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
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

@Component({
  selector: 'app-sf-context-menu-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfContextMenuComponent],
  template: `
    <div id="sf-context-demo" class="surface">คลิกขวาที่พื้นนี้</div>
    <app-sf-context-menu
      target="#sf-context-demo"
      [items]="items"
      [options]="options()"
      (select)="picked.set($event.item.text ?? '')"
    />
    <p class="fine">เลือก: {{ picked() || 'ยังไม่เลือก' }}</p>
  `,
  styles: `
    .surface {
      padding: 28px 16px;
      border: 1px dashed var(--border-glass);
      border-radius: 12px;
      text-align: center;
    }
    .fine { margin: 8px 0 0; }
  `,
})
export class SfContextMenuCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly items = ITEMS;
  protected readonly picked = signal('');
  protected readonly options = computed(() => this.ctx.options() as Partial<ContextMenuModel>);
}
