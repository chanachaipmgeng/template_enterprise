import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfDropdownMenuComponent, type SfDropdownMenuOptions, type SfMenuItem } from './sf-dropdown-menu';

const ITEMS: readonly SfMenuItem[] = [
  { id: 'edit', text: 'แก้ไข', iconCss: 'e-icons e-edit' },
  { id: 'copy', text: 'คัดลอก', iconCss: 'e-icons e-copy' },
  { separator: true },
  { id: 'export', text: 'ส่งออก', iconCss: 'e-icons e-export' },
];

@Component({
  selector: 'app-catalog-dropdown-menu-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfDropdownMenuComponent, CatalogVariants, CatalogVariant],
  template: `
    <ng-template #menuItem let-item>
      @if (!item.separator) {
        <span class="dd-item">
          @if (item.iconCss) {
            <span [class]="item.iconCss"></span>
          }
          {{ item.text }}
        </span>
      }
    </ng-template>
    <app-catalog-variants>
      <app-catalog-variant label="หลัก">
        <app-sf-dropdown-menu
          content="การทำงาน"
          iconCss="e-icons e-menu"
          variant="primary"
          [items]="items"
          [itemTemplate]="useTemplate() ? menuItem : null"
          [options]="options()"
          (select)="picked.set($event.item?.text ?? '')"
        />
        <p class="fine">เลือก: {{ picked() || '—' }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="เส้นขอบ">
        <app-sf-dropdown-menu content="เพิ่มเติม" iconCss="e-icons e-menu" variant="outline" [items]="items" />
      </app-catalog-variant>
      <app-catalog-variant label="ไอคอนบน · สำเร็จ">
        <app-sf-dropdown-menu
          content="เมนู"
          iconCss="e-icons e-menu"
          iconPosition="Top"
          variant="success"
          [items]="items"
        />
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <app-sf-dropdown-menu content="การทำงาน" iconCss="e-icons e-menu" [disabled]="true" [items]="items" />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .dd-item { display: inline-flex; align-items: center; gap: var(--space-2); }
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class DropdownMenuCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly items = ITEMS;
  protected readonly options = computed(() => this.ctx.options() as SfDropdownMenuOptions);
  protected readonly picked = signal('');
  protected readonly useTemplate = computed(() => this.ctx.on('popupTemplate'));
}
