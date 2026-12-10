import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { AccordionModel } from '@syncfusion/ej2-navigations';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SfAccordionComponent, SfAccordionItem } from './sf-accordion';

const ITEMS: SfAccordionItem[] = [
  { id: 'scope', header: 'ขอบเขต', content: 'งานนี้ครอบคลุมหน้ารายการและหน้ารายละเอียด', iconCss: 'e-icons e-description', expanded: true },
  { id: 'people', header: 'ผู้เกี่ยวข้อง', content: 'ผู้จัดทำ หนึ่งคน และผู้ตรวจ สองคน', iconCss: 'e-icons e-people' },
  { id: 'note', header: 'หมายเหตุ', content: 'ข้อมูลนี้เป็นตัวอย่าง ไม่ได้บันทึกจริง', iconCss: 'e-icons e-comment-show' },
];

@Component({
  selector: 'app-sf-accordion-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfAccordionComponent],
  template: `
    <app-sf-accordion
      [items]="items"
      [expandedIndices]="open()"
      motion="none"
      [options]="options()"
      (expandedIndicesChange)="open.set($event)"
    />
    <p class="fine">แผงที่เปิด: {{ open().join(', ') || 'ไม่มี' }}</p>
  `,
  styles: `
    .fine { margin: 8px 0 0; }
  `,
})
export class SfAccordionCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly items = ITEMS;
  protected readonly open = signal<readonly number[]>([0]);
  protected readonly options = computed(() => this.ctx.options() as Partial<AccordionModel>);
}
