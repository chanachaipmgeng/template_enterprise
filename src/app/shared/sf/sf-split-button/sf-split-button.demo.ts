import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { type SfMenuItem } from '../sf-dropdown-menu/sf-dropdown-menu';
import { SfSplitButtonComponent, type SfSplitButtonOptions } from './sf-split-button';

const ITEMS: readonly SfMenuItem[] = [
  { id: 'draft', text: 'บันทึกฉบับร่าง', iconCss: 'e-icons e-edit' },
  { id: 'close', text: 'บันทึกและปิด', iconCss: 'e-icons e-check' },
  { separator: true },
  { id: 'export', text: 'ส่งออก', iconCss: 'e-icons e-export' },
];

@Component({
  selector: 'app-catalog-split-button-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSplitButtonComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="หลัก">
        <app-sf-split-button
          content="บันทึก"
          iconCss="e-icons e-check"
          variant="primary"
          [items]="items"
          [options]="options()"
          (click)="last.set('ปุ่มหลัก')"
          (select)="last.set($event.item?.text ?? '')"
        />
        <p class="fine">การทำงานล่าสุด: {{ last() || '—' }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="เส้นขอบ">
        <app-sf-split-button content="ส่งออก" iconCss="e-icons e-export" variant="outline" [items]="items" />
      </app-catalog-variant>
      <app-catalog-variant label="ไอคอนบน · สำเร็จ">
        <app-sf-split-button
          content="ยืนยัน"
          iconCss="e-icons e-check"
          iconPosition="Top"
          variant="success"
          [items]="items"
        />
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <app-sf-split-button content="บันทึก" iconCss="e-icons e-check" [disabled]="true" [items]="items" />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SplitButtonCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly items = ITEMS;
  protected readonly options = computed(() => this.ctx.options() as SfSplitButtonOptions);
  protected readonly last = signal('');
}
