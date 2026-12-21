import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { type DragEventArgs } from '@syncfusion/ej2-angular-kanban';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { catalogOn, type SfCatalogToggleSource } from '../sf-catalog-demo';
import { SfKanbanComponent, type SfKanbanCard, type SfKanbanColumn } from './sf-kanban';

const COLUMNS: SfKanbanColumn[] = [
  { key: 'todo', header: 'รอดำเนินการ', minCount: 1, maxCount: 4, allowToggle: true },
  { key: 'doing', header: 'กำลังทำ', minCount: 1, maxCount: 2, allowToggle: true },
  { key: 'done', header: 'เสร็จ', allowToggle: true },
];

const QUIET_COLUMNS: SfKanbanColumn[] = [
  { key: 'todo', header: 'รอดำเนินการ', allowToggle: true },
  { key: 'doing', header: 'กำลังทำ', allowToggle: true },
  { key: 'hold', header: 'พัก', allowToggle: true },
];

const QUIET_CARDS: SfKanbanCard[] = [
  { id: 'q1', title: 'ร่างขอบเขตงาน', status: 'todo', summary: 'เก็บหัวข้อกับเจ้าของงาน' },
  { id: 'q2', title: 'ตรวจแบบฟอร์ม', status: 'doing', summary: 'เทียบฟิลด์ที่ขาด' },
];

const CARDS: SfKanbanCard[] = [
  { id: '1', title: 'ร่างขอบเขตงาน', status: 'todo', summary: 'เก็บหัวข้อกับเจ้าของงาน', tags: 'เอกสาร', swimlane: 'docs', swimlaneText: 'เอกสาร' },
  { id: '2', title: 'ตรวจแบบฟอร์ม', status: 'doing', summary: 'เทียบฟิลด์ที่ขาด', tags: 'เอกสาร', swimlane: 'docs', swimlaneText: 'เอกสาร' },
  { id: '3', title: 'สรุปรายงานสัปดาห์', status: 'todo', summary: 'รวมตัวเลขสามแผนก', tags: 'รายงาน', swimlane: 'reports', swimlaneText: 'รายงาน' },
  { id: '4', title: 'จัดลำดับไตรมาส', status: 'doing', summary: 'เรียงงานที่ค้าง', tags: 'รายงาน', swimlane: 'reports', swimlaneText: 'รายงาน' },
  { id: '5', title: 'ปิดงานชุดเก่า', status: 'done', summary: 'ย้ายไปคลัง', tags: 'เอกสาร', swimlane: 'docs', swimlaneText: 'เอกสาร' },
  { id: '6', title: 'เทียบรายการซ้ำ', status: 'todo', summary: 'หาบัตรที่ชื่อซ้ำ', tags: 'รายงาน', swimlane: 'reports', swimlaneText: 'รายงาน' },
];

@Component({
  selector: 'app-sf-kanban-catalog-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfKanbanComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ตามตัวเลือก">
        <app-sf-kanban
          [columns]="columns"
          [cards]="cards"
          [allowDragAndDrop]="drag()"
          [dialogEditing]="dialog()"
          [cardTemplate]="cardTpl"
          [swimlaneTemplate]="laneTpl"
          height="420px"
          motion="none"
          (dragStop)="onDrag($event)"
        />
        <p class="fine">{{ note() }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="ปิดลาก · คอลัมน์ว่าง">
        <app-sf-kanban
          [columns]="quietColumns"
          [cards]="quietCards"
          [allowDragAndDrop]="false"
          [dialogEditing]="false"
          [showEmptyColumn]="true"
          [cardTemplate]="cardTpl"
          height="280px"
          motion="none"
        />
      </app-catalog-variant>
    </app-catalog-variants>
    <ng-template #cardTpl let-row>
      <div class="card">
        <strong>{{ row.Title }}</strong>
        <p>{{ row.Summary }}</p>
      </div>
    </ng-template>
    <ng-template #laneTpl let-lane>
      <strong>{{ lane.SwimlaneText || lane.text || lane.keyField }}</strong>
    </ng-template>
  `,
  styles: `
    .card { display: grid; gap: var(--space-1); padding: var(--space-0-5) 0; }
    .card p { margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfKanbanCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true }) as SfCatalogToggleSource | null;
  protected readonly columns = COLUMNS;
  protected readonly cards = CARDS;
  protected readonly quietColumns = QUIET_COLUMNS;
  protected readonly quietCards = QUIET_CARDS;
  protected readonly note = signal('ลากบัตรเพื่อดูเหตุการณ์');
  protected readonly drag = computed(() => catalogOn(this.ctx, 'allowDragAndDrop', true));
  protected readonly dialog = computed(() => catalogOn(this.ctx, 'dialogEditing', true));

  protected onDrag(event: DragEventArgs): void {
    const title = String(event.data[0]?.['Title'] ?? '');
    this.note.set(title ? `ย้าย ${title}` : 'ย้ายบัตรแล้ว');
  }
}
