import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SfSpeedDialComponent, type SfSpeedDialItem, type SfSpeedDialOptions } from './sf-speed-dial';

const ITEMS: readonly SfSpeedDialItem[] = [
  { id: 'edit', text: 'แก้ไข', iconCss: 'e-icons e-edit', title: 'แก้ไข' },
  { id: 'copy', text: 'คัดลอก', iconCss: 'e-icons e-copy', title: 'คัดลอก' },
  { id: 'export', text: 'ส่งออก', iconCss: 'e-icons e-export', title: 'ส่งออก' },
];

@Component({
  selector: 'app-catalog-speed-dial-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSpeedDialComponent],
  template: `
    <ng-template #dialItem let-item>
      <span class="sd-item">{{ item.text }}</span>
    </ng-template>
    <app-sf-speed-dial
      openIconCss="e-icons e-plus"
      closeIconCss="e-icons e-close"
      [items]="items"
      [itemTemplate]="useTemplate() ? dialItem : null"
      [options]="options()"
      (itemClick)="picked.set($event.item?.text ?? '')"
    />
    <p class="fine">รายการ: {{ picked() || '—' }}</p>
  `,
  styles: `
    .sd-item { padding: 0 8px; font-size: 12px; white-space: nowrap; }
    .fine { margin: 8px 0 0; color: var(--muted); font-size: 13px; }
  `,
})
export class SpeedDialCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly items = ITEMS;
  protected readonly options = computed(() => this.ctx.options() as SfSpeedDialOptions);
  protected readonly picked = signal('');
  protected readonly useTemplate = computed(() => this.ctx.on('itemTemplate'));
}
