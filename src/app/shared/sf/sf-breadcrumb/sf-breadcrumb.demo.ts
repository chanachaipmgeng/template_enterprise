import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { BreadcrumbModel } from '@syncfusion/ej2-navigations';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfBreadcrumbComponent, SfBreadcrumbItem } from './sf-breadcrumb';

const ITEMS: SfBreadcrumbItem[] = [
  { id: 'home', text: 'หน้าแรก', route: '/catalog', iconCss: 'e-icons e-home' },
  { id: 'nav', text: 'เนวิเกชัน', route: '/catalog' },
  { id: 'here', text: 'ตัวอย่าง' },
];

const COLLAPSED: SfBreadcrumbItem[] = [
  { id: 'col-home', text: 'หน้าแรก', iconCss: 'e-icons e-home' },
  { id: 'col-work', text: 'งาน' },
  { id: 'col-docs', text: 'เอกสาร' },
  { id: 'col-nav', text: 'เนวิเกชัน' },
  { id: 'col-here', text: 'ตัวอย่าง' },
];

const MENU: SfBreadcrumbItem[] = [
  { id: 'menu-home', text: 'หน้าแรก', iconCss: 'e-icons e-home' },
  { id: 'menu-work', text: 'งาน' },
  { id: 'menu-docs', text: 'เอกสาร' },
  { id: 'menu-nav', text: 'เนวิเกชัน' },
  { id: 'menu-here', text: 'ตัวอย่าง' },
];

@Component({
  selector: 'app-sf-breadcrumb-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfBreadcrumbComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="เส้นทาง">
        <app-sf-breadcrumb [items]="items" [maxItems]="4" motion="none" [options]="options()" (itemClick)="onClick($event)" />
        <p class="fine">คลิกล่าสุด: {{ last() || 'ยังไม่คลิก' }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="ยุบเป็นจุด">
        <app-sf-breadcrumb [items]="collapsed" overflowMode="Collapsed" [maxItems]="2" [enableNavigation]="false" motion="none" />
      </app-catalog-variant>
      <app-catalog-variant label="เมนูส่วนเกิน">
        <app-sf-breadcrumb [items]="menu" overflowMode="Menu" [maxItems]="2" [enableNavigation]="false" motion="none" />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .fine { margin: var(--space-2) 0 0; }
  `,
})
export class SfBreadcrumbCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly items = ITEMS;
  protected readonly collapsed = COLLAPSED;
  protected readonly menu = MENU;
  protected readonly last = signal('');
  protected readonly options = computed(() => this.ctx.options() as Partial<BreadcrumbModel>);

  protected onClick(args: { item?: { text?: string } }): void {
    this.last.set(args.item?.text ?? '');
  }
}
