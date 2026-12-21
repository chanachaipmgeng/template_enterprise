import { ChangeDetectionStrategy, Component } from '@angular/core';
import { type ConnectorModel, type NodeModel } from '@syncfusion/ej2-angular-diagrams';
import { SfDiagramComponent } from '../../../shared/sf/sf-diagram/sf-diagram';
import { SfGanttComponent, type SfGanttTask } from '../../../shared/sf/sf-gantt/sf-gantt';
import { SfTreeGridComponent, type SfTreeGridColumn, type SfTreeGridOptions } from '../../../shared/sf/sf-tree-grid/sf-tree-grid';
import { SectionCardComponent } from '../../../shared/ui/section-card/section-card';
import { GANTT_TASKS } from '../fixtures';

interface PlanRow {
  id: number;
  name: string;
  progress: number;
  children?: PlanRow[];
}

const PLAN_ROWS = planRows(GANTT_TASKS);
const ROOT_NAME = GANTT_TASKS[0]?.name ?? 'แผน';
const ROOT_PROGRESS = `${GANTT_TASKS[0]?.progress ?? 0}%`;
const HANDOFF_NODES = handoffNodes();
const HANDOFF_LINKS: ConnectorModel[] = [
  { id: 'need-design', sourceID: 'need', targetID: 'design' },
  { id: 'need-docs', sourceID: 'need', targetID: 'docs' },
  { id: 'design-accept', sourceID: 'design', targetID: 'accept' },
  { id: 'docs-accept', sourceID: 'docs', targetID: 'accept' },
];

const TREE_COLUMNS: SfTreeGridColumn[] = [
  { field: 'id', headerText: 'รหัส', width: 80, isPrimaryKey: true, type: 'number' },
  { field: 'name', headerText: 'งาน', width: 220 },
  { field: 'progress', headerText: 'คืบหน้า', width: 110, textAlign: 'Right', type: 'number' },
];

const TREE_OPTIONS: SfTreeGridOptions = {
  height: 240,
  paging: false,
  sorting: false,
  filtering: false,
  motion: 'none',
  childMapping: 'children',
  treeColumnIndex: 1,
};

@Component({
  selector: 'app-showcase-plan-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SectionCardComponent, SfTreeGridComponent, SfGanttComponent, SfDiagramComponent],
  template: `
    <app-section-card
      title="ต้นไม้งาน"
      [subtitle]="'โครงของ «' + rootName + '»'"
      [badge]="rootProgress"
      badgeTone="info"
    >
      <app-sf-tree-grid [data]="rows" [columns]="columns" [options]="treeOptions" />
    </app-section-card>

    <app-section-card title="เส้นเวลา" subtitle="งานชุดเดียวกันบนแกนต์ อ่านอย่างเดียว">
      <app-sf-gantt [tasks]="tasks" [projectStart]="projectStart" [projectEnd]="projectEnd" height="300px" />
    </app-section-card>

    <app-section-card title="ผังส่งต่อ" subtitle="ลำดับส่งต่องานย่อยก่อนปิดแผน">
      <app-sf-diagram
        [nodes]="nodes"
        [connectors]="links"
        [snapping]="false"
        [undoRedo]="false"
        height="280px"
        motion="none"
      />
      <p class="fine handoff">จาก{{ needName }} แยกไป{{ designName }}กับ{{ docsName }} แล้วรวมที่{{ acceptName }}</p>
    </app-section-card>
  `,
  styles: `
    :host { display: grid; gap: var(--space-3-5); min-width: 0; }
    .handoff { margin-top: var(--space-2); }
  `,
})
export class ShowcasePlanScreen {
  protected readonly rows = PLAN_ROWS;
  protected readonly columns = TREE_COLUMNS;
  protected readonly treeOptions = TREE_OPTIONS;
  protected readonly tasks = GANTT_TASKS;
  protected readonly projectStart = new Date(2026, 11, 8);
  protected readonly projectEnd = new Date(2026, 11, 26);
  protected readonly nodes = HANDOFF_NODES;
  protected readonly links = HANDOFF_LINKS;
  protected readonly rootName = ROOT_NAME;
  protected readonly rootProgress = ROOT_PROGRESS;
  protected readonly needName = taskName(2);
  protected readonly designName = taskName(3);
  protected readonly docsName = taskName(5);
  protected readonly acceptName = taskName(4);
}

function planRows(tasks: readonly SfGanttTask[]): PlanRow[] {
  return tasks.map((task) => {
    const row: PlanRow = {
      id: task.id,
      name: task.name,
      progress: task.progress ?? 0,
    };
    if (task.children?.length) row.children = planRows(task.children);
    return row;
  });
}

function findTask(tasks: readonly SfGanttTask[], id: number): SfGanttTask | undefined {
  for (const task of tasks) {
    if (task.id === id) return task;
    const child = task.children ? findTask(task.children, id) : undefined;
    if (child) return child;
  }
  return undefined;
}

function taskName(id: number): string {
  return findTask(GANTT_TASKS, id)?.name ?? '';
}

function handoffNodes(): NodeModel[] {
  const placed = [
    { id: 'need', taskId: 2, x: 220, y: 46, width: 168 },
    { id: 'design', taskId: 3, x: 100, y: 136, width: 156 },
    { id: 'docs', taskId: 5, x: 340, y: 136, width: 156 },
    { id: 'accept', taskId: 4, x: 220, y: 220, width: 120 },
  ];
  return placed.map((item) => ({
    id: item.id,
    offsetX: item.x,
    offsetY: item.y,
    width: item.width,
    height: 44,
    annotations: [{ content: taskName(item.taskId) }],
  }));
}
