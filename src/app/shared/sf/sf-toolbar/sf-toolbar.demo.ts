import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ToolbarModel } from '@syncfusion/ej2-navigations';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SfToolbarComponent, SfToolbarItem } from './sf-toolbar';

const ITEMS: SfToolbarItem[] = [
  { id: 'new', text: 'ใหม่', prefixIcon: 'e-icons e-plus' },
  { id: 'sep', type: 'Separator' },
  { id: 'edit', text: 'แก้ไข', prefixIcon: 'e-icons e-edit' },
  { id: 'search', text: 'ค้นหา', prefixIcon: 'e-icons e-search', align: 'Right' },
];

@Component({
  selector: 'app-sf-toolbar-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfToolbarComponent],
  template: `
    <app-sf-toolbar [items]="items" overflowMode="Scrollable" motion="none" [options]="options()" (clicked)="onClick($event)" />
    <p class="fine">คลิก: {{ last() || 'ยังไม่คลิก' }}</p>
  `,
  styles: `
    .fine { margin: 8px 0 0; }
  `,
})
export class SfToolbarCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly items = ITEMS;
  protected readonly last = signal('');
  protected readonly options = computed(() => this.ctx.options() as Partial<ToolbarModel>);

  protected onClick(args: { item?: { text?: string } }): void {
    this.last.set(args.item?.text ?? '');
  }
}
