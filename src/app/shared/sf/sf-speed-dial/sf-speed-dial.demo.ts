import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfSpeedDialComponent, type SfSpeedDialItem, type SfSpeedDialOptions } from './sf-speed-dial';

const ITEMS: readonly SfSpeedDialItem[] = [
  { id: 'edit', text: 'แก้ไข', iconCss: 'e-icons e-edit', title: 'แก้ไข' },
  { id: 'copy', text: 'คัดลอก', iconCss: 'e-icons e-copy', title: 'คัดลอก' },
  { id: 'export', text: 'ส่งออก', iconCss: 'e-icons e-export', title: 'ส่งออก' },
];

@Component({
  selector: 'app-catalog-speed-dial-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSpeedDialComponent, CatalogVariants, CatalogVariant],
  template: `
    <ng-template #dialItem let-item>
      <span class="sd-item">{{ item.text }}</span>
    </ng-template>
    <app-catalog-variants layout="row">
      <app-catalog-variant label="หลัก">
        <app-sf-speed-dial
          openIconCss="e-icons e-plus"
          closeIconCss="e-icons e-close"
          [items]="items"
          [itemTemplate]="useTemplate() ? dialItem : null"
          [options]="options()"
          (itemClick)="picked.set($event.item?.text ?? '')"
        />
        <p class="fine">รายการ: {{ picked() || '—' }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="รัศมี">
        <app-sf-speed-dial
          content="รัศมี"
          openIconCss="e-icons e-plus"
          closeIconCss="e-icons e-close"
          mode="Radial"
          position="BottomLeft"
          [items]="items"
        />
      </app-catalog-variant>
      <app-catalog-variant label="ชี้เพื่อเปิด">
        <app-sf-speed-dial
          content="ชี้"
          openIconCss="e-icons e-plus"
          closeIconCss="e-icons e-close"
          direction="Down"
          position="TopRight"
          [opensOnHover]="true"
          [items]="items"
        />
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <app-sf-speed-dial
          content="ปิด"
          openIconCss="e-icons e-plus"
          closeIconCss="e-icons e-close"
          position="BottomCenter"
          [disabled]="true"
          [items]="items"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .sd-item { padding: 0 var(--space-2); font-size: var(--text-sm); white-space: nowrap; }
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SpeedDialCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly items = ITEMS;
  protected readonly options = computed(() => this.ctx.options() as SfSpeedDialOptions);
  protected readonly picked = signal('');
  protected readonly useTemplate = computed(() => this.ctx.on('itemTemplate'));
}
