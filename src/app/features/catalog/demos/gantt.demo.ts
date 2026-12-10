import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SfGanttComponent, SfGanttTask } from '../../../shared/sf/sf-gantt/sf-gantt';

const TASKS: SfGanttTask[] = [
  {
    id: 1,
    name: 'เปิดตัวระบบ',
    start: new Date(2026, 11, 8),
    end: new Date(2026, 11, 19),
    progress: 42,
    children: [
      { id: 2, name: 'เก็บความต้องการ', start: new Date(2026, 11, 8), duration: 3, progress: 100 },
      { id: 3, name: 'ออกแบบหน้าจอ', start: new Date(2026, 11, 11), duration: 4, progress: 45, predecessor: '2FS' },
      { id: 4, name: 'ตรวจรับ', start: new Date(2026, 11, 17), duration: 2, progress: 10, predecessor: '3FS' },
    ],
  },
  { id: 5, name: 'เอกสารประกอบ', start: new Date(2026, 11, 15), duration: 3, progress: 20 },
];

@Component({
  selector: 'app-catalog-gantt-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfGanttComponent],
  template: `
    <app-sf-gantt
      [tasks]="tasks"
      [projectStart]="start"
      [projectEnd]="end"
      height="440px"
    />
  `,
})
export class GanttCatalogDemo {
  protected readonly tasks = TASKS;
  protected readonly start = new Date(2026, 11, 1);
  protected readonly end = new Date(2026, 11, 31);
}
