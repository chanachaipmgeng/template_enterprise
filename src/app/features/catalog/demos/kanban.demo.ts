import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SfKanbanCard, SfKanbanColumn, SfKanbanComponent } from '../../../shared/sf/sf-kanban/sf-kanban';
import { CatalogDemoContext } from '../catalog-demo.context';

const COLUMNS: SfKanbanColumn[] = [
  { key: 'todo', header: 'รอดำเนินการ' },
  { key: 'doing', header: 'กำลังทำ' },
  { key: 'done', header: 'เสร็จ' },
];

const CARDS: SfKanbanCard[] = [
  { id: 'K-1', title: 'K-1', status: 'todo', summary: 'ร่างขอบเขตงาน', tags: 'เอกสาร' },
  { id: 'K-2', title: 'K-2', status: 'doing', summary: 'ตรวจแบบฟอร์ม', tags: 'ฟอร์ม' },
  { id: 'K-3', title: 'K-3', status: 'done', summary: 'สรุปรายงานประจำสัปดาห์', tags: 'รายงาน' },
  { id: 'K-4', title: 'K-4', status: 'todo', summary: 'จัดลำดับงานไตรมาส', tags: 'วางแผน' },
];

@Component({
  selector: 'app-catalog-kanban-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfKanbanComponent],
  template: `
    <app-sf-kanban
      [columns]="columns"
      [cards]="cards"
      height="420px"
      [allowDragAndDrop]="ctx.on('allowDragAndDrop')"
    />
  `,
})
export class KanbanCatalogDemo {
  protected readonly ctx = inject(CatalogDemoContext);
  protected readonly columns = COLUMNS;
  protected readonly cards = CARDS;
}
