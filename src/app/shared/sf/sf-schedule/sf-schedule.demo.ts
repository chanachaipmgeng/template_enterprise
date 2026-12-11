import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { type ScheduleModel } from '@syncfusion/ej2-angular-schedule';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOn, sfCatalogOptions, sfCatalogPick } from '../sf-demo';
import {
  SF_SCHEDULE_EDIT_PROVIDERS,
  SF_SCHEDULE_TIMELINE_PROVIDERS,
  SfScheduleComponent,
  type SfScheduleEvent,
  type SfScheduleView,
} from './sf-schedule';

const EVENTS: SfScheduleEvent[] = [
  { Id: 1, Subject: 'ประชุมเช้า', StartTime: new Date(2026, 11, 11, 9, 0), EndTime: new Date(2026, 11, 11, 10, 30), RoomId: 1 },
  { Id: 2, Subject: 'ตรวจเอกสาร', StartTime: new Date(2026, 11, 11, 13, 0), EndTime: new Date(2026, 11, 11, 15, 0), RoomId: 2 },
  {
    Id: 3,
    Subject: 'สรุปสัปดาห์',
    StartTime: new Date(2026, 11, 12, 11, 0),
    EndTime: new Date(2026, 11, 12, 12, 0),
    RecurrenceRule: 'FREQ=WEEKLY;BYDAY=FR;COUNT=4',
    RoomId: 1,
  },
];

const VIEWS = new Set<SfScheduleView>(['Day', 'Week', 'Month', 'Agenda', 'TimelineWeek']);

@Component({
  selector: 'app-sf-schedule-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfScheduleComponent, CatalogVariants, CatalogVariant],
  providers: [...SF_SCHEDULE_TIMELINE_PROVIDERS, ...SF_SCHEDULE_EDIT_PROVIDERS],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ตามตัวเลือก">
        <app-sf-schedule
          [events]="events"
          [selectedDate]="selectedDate"
          [currentView]="view()"
          [views]="viewList"
          [readonly]="locked()"
          [allowDragAndDrop]="!locked()"
          [allowResizing]="!locked()"
          [workHours]="workHours"
          [resources]="resources"
          [options]="options()"
          [stateMotion]="true"
          height="460px"
        />
      </app-catalog-variant>
      <app-catalog-variant label="เดือน · อ่านอย่างเดียว">
        <app-sf-schedule
          [events]="events"
          [selectedDate]="selectedDate"
          currentView="Month"
          [views]="monthViews"
          [readonly]="true"
          [allowDragAndDrop]="false"
          [allowResizing]="false"
          height="380px"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
})
export class SfScheduleDemo {
  protected readonly options = sfCatalogOptions<Partial<ScheduleModel>>();
  private readonly viewPick = sfCatalogPick('currentView', 'Week');
  protected readonly locked = sfCatalogOn('readonly', true);
  protected readonly events = EVENTS;
  protected readonly selectedDate = new Date(2026, 11, 11);
  protected readonly viewList: SfScheduleView[] = ['Day', 'Week', 'Month', 'Agenda', 'TimelineWeek'];
  protected readonly monthViews: SfScheduleView[] = ['Month'];
  protected readonly workHours = { highlight: true, start: '08:30', end: '17:30' };
  protected readonly resources = [
    {
      name: 'Rooms',
      field: 'RoomId',
      title: 'ห้อง',
      idField: 'id',
      textField: 'text',
      dataSource: [
        { id: 1, text: 'ห้องประชุม' },
        { id: 2, text: 'ห้องทำงาน' },
      ],
    },
  ];
  protected readonly view = computed(() => {
    const value = this.viewPick();
    return VIEWS.has(value as SfScheduleView) ? (value as SfScheduleView) : 'Week';
  });
}
