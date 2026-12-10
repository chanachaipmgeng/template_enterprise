import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { type DragEventArgs } from '@syncfusion/ej2-angular-kanban';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { catalogOn, type SfCatalogToggleSource } from '../sf-catalog-demo';
import { SfKanbanComponent, type SfKanbanCard, type SfKanbanColumn } from './sf-kanban';

const COLUMNS: SfKanbanColumn[] = [
  { key: 'todo', header: 'รอดำเนินการ', minCount: 1, maxCount: 4, allowToggle: true },
  { key: 'doing', header: 'กำลังทำ', minCount: 1, maxCount: 2, allowToggle: true },
  { key: 'done', header: 'เสร็จ', allowToggle: true },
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
  imports: [SfKanbanComponent],
  template: `
    <app-sf-kanban
      [columns]="columns"
      [cards]="cards"
      [allowDragAndDrop]="drag()"
      [dialogEditing]="dialog()"
      [cardTemplate]="cardTpl"
      [swimlaneTemplate]="laneTpl"
      height="480px"
      motion="none"
      (dragStop)="onDrag($event)"
    />
    <p class="fine">{{ note() }}</p>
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
    .card { display: grid; gap: 4px; padding: 2px 0; }
    .card p { margin: 0; color: var(--muted); font-size: 12px; }
    .fine { margin: 8px 0 0; color: var(--muted); font-size: 13px; }
  `,
})
export class SfKanbanCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true }) as SfCatalogToggleSource | null;
  protected readonly columns = COLUMNS;
  protected readonly cards = CARDS;
  protected readonly note = signal('ลากบัตรเพื่อดูเหตุการณ์');
  protected readonly drag = computed(() => catalogOn(this.ctx, 'allowDragAndDrop', true));
  protected readonly dialog = computed(() => catalogOn(this.ctx, 'dialogEditing', true));

  protected onDrag(event: DragEventArgs): void {
    const title = String(event.data[0]?.['Title'] ?? '');
    this.note.set(title ? `ย้าย ${title}` : 'ย้ายบัตรแล้ว');
  }
}
