import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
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
  imports: [SfDropdownMenuComponent],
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
  `,
  styles: `
    .dd-item { display: inline-flex; align-items: center; gap: 8px; }
    .fine { margin: 8px 0 0; color: var(--muted); font-size: 13px; }
  `,
})
export class DropdownMenuCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly items = ITEMS;
  protected readonly options = computed(() => this.ctx.options() as SfDropdownMenuOptions);
  protected readonly picked = signal('');
  protected readonly useTemplate = computed(() => this.ctx.on('popupTemplate'));
}
