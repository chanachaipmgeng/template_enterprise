import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ToolbarModel } from '@syncfusion/ej2-navigations';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfToolbarComponent, SfToolbarItem } from './sf-toolbar';

const ITEMS: SfToolbarItem[] = [
  { id: 'new', text: 'ใหม่', prefixIcon: 'e-icons e-plus' },
  { id: 'sep', type: 'Separator' },
  { id: 'edit', text: 'แก้ไข', prefixIcon: 'e-icons e-edit' },
  { id: 'search', text: 'ค้นหา', prefixIcon: 'e-icons e-search', align: 'Right' },
];

const POPUP: SfToolbarItem[] = [
  { id: 'pop-new', text: 'ใหม่', prefixIcon: 'e-icons e-plus' },
  { id: 'pop-edit', text: 'แก้ไข', prefixIcon: 'e-icons e-edit' },
  { id: 'pop-cut', text: 'ตัด', prefixIcon: 'e-icons e-cut' },
  { id: 'pop-copy', text: 'คัดลอก', prefixIcon: 'e-icons e-copy' },
  { id: 'pop-paste', text: 'วาง', prefixIcon: 'e-icons e-paste' },
  { id: 'pop-filter', text: 'กรอง', prefixIcon: 'e-icons e-filter' },
];

const ROWS: SfToolbarItem[] = [
  { id: 'row-new', text: 'ใหม่', prefixIcon: 'e-icons e-plus' },
  { id: 'row-edit', text: 'แก้ไข', prefixIcon: 'e-icons e-edit' },
  { id: 'row-cut', text: 'ตัด', prefixIcon: 'e-icons e-cut' },
  { id: 'row-copy', text: 'คัดลอก', prefixIcon: 'e-icons e-copy' },
  { id: 'row-paste', text: 'วาง', prefixIcon: 'e-icons e-paste' },
  { id: 'row-filter', text: 'กรอง', prefixIcon: 'e-icons e-filter' },
];

@Component({
  selector: 'app-sf-toolbar-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfToolbarComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="เลื่อนได้">
        <app-sf-toolbar [items]="items" overflowMode="Scrollable" motion="none" [options]="options()" (clicked)="onClick($event)" />
        <p class="fine">คลิก: {{ last() || 'ยังไม่คลิก' }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="ป๊อปอัป">
        <app-sf-toolbar [items]="popup" overflowMode="Popup" width="260px" motion="none" />
      </app-catalog-variant>
      <app-catalog-variant label="หลายแถว">
        <app-sf-toolbar [items]="rows" overflowMode="MultiRow" width="280px" motion="none" />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .fine { margin: var(--space-2) 0 0; }
  `,
})
export class SfToolbarCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly items = ITEMS;
  protected readonly popup = POPUP;
  protected readonly rows = ROWS;
  protected readonly last = signal('');
  protected readonly options = computed(() => this.ctx.options() as Partial<ToolbarModel>);

  protected onClick(args: { item?: { text?: string } }): void {
    this.last.set(args.item?.text ?? '');
  }
}
