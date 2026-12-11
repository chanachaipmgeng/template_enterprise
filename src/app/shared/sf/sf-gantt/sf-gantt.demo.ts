import { ChangeDetectionStrategy, Component } from '@angular/core';
import { type GanttModel } from '@syncfusion/ej2-angular-gantt';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOptions } from '../sf-demo';
import {
  SF_GANTT_CRITICAL_PATH_PROVIDERS,
  SF_GANTT_EDIT_PROVIDERS,
  SF_GANTT_EXCEL_EXPORT_PROVIDERS,
  SF_GANTT_PDF_EXPORT_PROVIDERS,
  SF_GANTT_TOOLBAR_PROVIDERS,
  SfGanttComponent,
  type SfGanttResource,
  type SfGanttTask,
} from './sf-gantt';

const RESOURCES: SfGanttResource[] = [
  { id: 1, name: 'มาลา' },
  { id: 2, name: 'กันต์' },
];

const TASKS: SfGanttTask[] = [
  {
    id: 1,
    name: 'เปิดตัวระบบ',
    start: new Date(2026, 11, 8),
    end: new Date(2026, 11, 19),
    progress: 42,
    baselineStart: new Date(2026, 11, 8),
    baselineEnd: new Date(2026, 11, 18),
    children: [
      { id: 2, name: 'เก็บความต้องการ', start: new Date(2026, 11, 8), duration: 3, progress: 100, resources: [1] },
      { id: 3, name: 'ออกแบบหน้าจอ', start: new Date(2026, 11, 11), duration: 4, progress: 45, predecessor: '2FS', resources: [2] },
      { id: 4, name: 'ตรวจรับ', start: new Date(2026, 11, 17), duration: 2, progress: 10, predecessor: '3FS', resources: [1, 2] },
    ],
  },
  { id: 5, name: 'เอกสารประกอบ', start: new Date(2026, 11, 15), duration: 3, progress: 20, predecessor: '2FS' },
];

@Component({
  selector: 'app-sf-gantt-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfGanttComponent, CatalogVariants, CatalogVariant],
  providers: [
    ...SF_GANTT_EDIT_PROVIDERS,
    ...SF_GANTT_TOOLBAR_PROVIDERS,
    ...SF_GANTT_CRITICAL_PATH_PROVIDERS,
    ...SF_GANTT_EXCEL_EXPORT_PROVIDERS,
    ...SF_GANTT_PDF_EXPORT_PROVIDERS,
  ],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="เปิดเส้นฐาน">
        <app-sf-gantt
          [tasks]="tasks"
          [resources]="resources"
          [projectStart]="start"
          [projectEnd]="end"
          [editSettings]="editSettings"
          [toolbar]="toolbar"
          [renderBaseline]="true"
          [enableCriticalPath]="true"
          [allowExcelExport]="true"
          [allowPdfExport]="true"
          [options]="options()"
          height="440px"
        />
      </app-catalog-variant>
      <app-catalog-variant label="ปิดเส้นฐาน">
        <app-sf-gantt
          [tasks]="tasks"
          [resources]="resources"
          [projectStart]="start"
          [projectEnd]="end"
          [toolbar]="plainToolbar"
          [renderBaseline]="false"
          [enableCriticalPath]="false"
          height="320px"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
})
export class SfGanttDemo {
  protected readonly options = sfCatalogOptions<Partial<GanttModel>>();
  protected readonly tasks = TASKS;
  protected readonly resources = RESOURCES;
  protected readonly start = new Date(2026, 11, 1);
  protected readonly end = new Date(2026, 11, 31);
  protected readonly editSettings = { allowEditing: true, allowTaskbarEditing: true };
  protected readonly toolbar = ['ZoomIn', 'ZoomOut', 'ZoomToFit', 'ExcelExport', 'PdfExport'];
  protected readonly plainToolbar = ['ZoomToFit'];
}
