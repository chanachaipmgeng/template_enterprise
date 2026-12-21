import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { AccordionModel } from '@syncfusion/ej2-navigations';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfAccordionComponent, SfAccordionItem } from './sf-accordion';

const ITEMS: SfAccordionItem[] = [
  { id: 'scope', header: 'ขอบเขต', content: 'งานนี้ครอบคลุมหน้ารายการและหน้ารายละเอียด', iconCss: 'e-icons e-description', expanded: true },
  { id: 'people', header: 'ผู้เกี่ยวข้อง', content: 'ผู้จัดทำ หนึ่งคน และผู้ตรวจ สองคน', iconCss: 'e-icons e-people' },
  { id: 'note', header: 'หมายเหตุ', content: 'ข้อมูลนี้เป็นตัวอย่าง ไม่ได้บันทึกจริง', iconCss: 'e-icons e-comment-show' },
];

const MULTI: SfAccordionItem[] = [
  { id: 'scope-multi', header: 'ขอบเขต', content: 'งานนี้ครอบคลุมหน้ารายการและหน้ารายละเอียด', iconCss: 'e-icons e-description' },
  { id: 'people-multi', header: 'ผู้เกี่ยวข้อง', content: 'ผู้จัดทำ หนึ่งคน และผู้ตรวจ สองคน', iconCss: 'e-icons e-people' },
  { id: 'note-multi', header: 'หมายเหตุ', content: 'ข้อมูลนี้เป็นตัวอย่าง ไม่ได้บันทึกจริง', iconCss: 'e-icons e-comment-show' },
];

const LOCKED: SfAccordionItem[] = [
  { id: 'scope-lock', header: 'ขอบเขต', content: 'งานนี้ครอบคลุมหน้ารายการและหน้ารายละเอียด', iconCss: 'e-icons e-description', expanded: true },
  { id: 'people-lock', header: 'ผู้เกี่ยวข้อง', content: 'แผงนี้ปิดใช้', iconCss: 'e-icons e-people', disabled: true },
  { id: 'note-lock', header: 'หมายเหตุ', content: 'ข้อมูลนี้เป็นตัวอย่าง ไม่ได้บันทึกจริง', iconCss: 'e-icons e-comment-show' },
];

@Component({
  selector: 'app-sf-accordion-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfAccordionComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="เปิดทีละแผง">
        <app-sf-accordion
          [items]="items"
          [expandedIndices]="open()"
          motion="none"
          [options]="options()"
          (expandedIndicesChange)="open.set($event)"
        />
        <p class="fine">แผงที่เปิด: {{ open().join(', ') || 'ไม่มี' }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="เปิดพร้อมกัน">
        <app-sf-accordion [items]="multi" expandMode="Multiple" [expandedIndices]="multiOpen" motion="none" />
      </app-catalog-variant>
      <app-catalog-variant label="มีแผงปิดใช้">
        <app-sf-accordion [items]="locked" motion="none" />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .fine { margin: var(--space-2) 0 0; }
  `,
})
export class SfAccordionCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly items = ITEMS;
  protected readonly multi = MULTI;
  protected readonly multiOpen = [0, 2];
  protected readonly locked = LOCKED;
  protected readonly open = signal<readonly number[]>([0]);
  protected readonly options = computed(() => this.ctx.options() as Partial<AccordionModel>);
}
