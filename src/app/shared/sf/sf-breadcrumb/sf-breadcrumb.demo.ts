import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { BreadcrumbModel } from '@syncfusion/ej2-navigations';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SfBreadcrumbComponent, SfBreadcrumbItem } from './sf-breadcrumb';

const ITEMS: SfBreadcrumbItem[] = [
  { id: 'home', text: 'หน้าแรก', route: '/catalog', iconCss: 'e-icons e-home' },
  { id: 'nav', text: 'เนวิเกชัน', route: '/catalog' },
  { id: 'here', text: 'ตัวอย่าง' },
];

@Component({
  selector: 'app-sf-breadcrumb-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfBreadcrumbComponent],
  template: `
    <app-sf-breadcrumb [items]="items" [maxItems]="4" motion="none" [options]="options()" (itemClick)="onClick($event)" />
    <p class="fine">คลิกล่าสุด: {{ last() || 'ยังไม่คลิก' }}</p>
  `,
  styles: `
    .fine { margin: 8px 0 0; }
  `,
})
export class SfBreadcrumbCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly items = ITEMS;
  protected readonly last = signal('');
  protected readonly options = computed(() => this.ctx.options() as Partial<BreadcrumbModel>);

  protected onClick(args: { item?: { text?: string } }): void {
    this.last.set(args.item?.text ?? '');
  }
}
