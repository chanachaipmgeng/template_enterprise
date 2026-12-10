import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { SfScheduleComponent, SfScheduleEvent, SfScheduleView } from '../../../shared/sf/sf-schedule/sf-schedule';
import { CatalogDemoContext } from '../catalog-demo.context';

const EVENTS: SfScheduleEvent[] = [
  { Id: 1, Subject: 'ประชุมเช้า', StartTime: new Date(2026, 11, 11, 9, 0), EndTime: new Date(2026, 11, 11, 10, 30) },
  { Id: 2, Subject: 'ตรวจเอกสาร', StartTime: new Date(2026, 11, 11, 13, 0), EndTime: new Date(2026, 11, 11, 15, 0) },
  { Id: 3, Subject: 'สรุปสัปดาห์', StartTime: new Date(2026, 11, 12, 11, 0), EndTime: new Date(2026, 11, 12, 12, 0) },
];

const VIEWS = new Set<SfScheduleView>(['Day', 'Week', 'Month', 'Agenda']);

@Component({
  selector: 'app-catalog-schedule-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfScheduleComponent],
  template: `
    <app-sf-schedule
      [events]="events"
      [selectedDate]="selectedDate"
      [currentView]="view()"
      [readonly]="ctx.on('readonly')"
      height="460px"
    />
  `,
})
export class ScheduleCatalogDemo {
  protected readonly ctx = inject(CatalogDemoContext);
  protected readonly events = EVENTS;
  protected readonly selectedDate = new Date(2026, 11, 11);
  protected readonly view = computed(() => viewOf(this.ctx.pick('currentView')));
}

function viewOf(value: string | number | boolean): SfScheduleView {
  return typeof value === 'string' && VIEWS.has(value as SfScheduleView) ? (value as SfScheduleView) : 'Week';
}
