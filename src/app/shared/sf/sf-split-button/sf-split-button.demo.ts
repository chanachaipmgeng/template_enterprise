import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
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
  imports: [SfSplitButtonComponent],
  template: `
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
  `,
  styles: `
    .fine { margin: 8px 0 0; color: var(--muted); font-size: 13px; }
  `,
})
export class SplitButtonCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly items = ITEMS;
  protected readonly options = computed(() => this.ctx.options() as SfSplitButtonOptions);
  protected readonly last = signal('');
}
