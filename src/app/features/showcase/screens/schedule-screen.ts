import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { SfButtonGroupComponent, type SfButtonGroupItem, type SfButtonGroupValue } from '../../../shared/sf/sf-button-group/sf-button-group';
import { SfCalendarComponent } from '../../../shared/sf/sf-calendar/sf-calendar';
import { SfScheduleComponent, type SfScheduleView } from '../../../shared/sf/sf-schedule/sf-schedule';
import { DateThaiPipe, DateTimePipe } from '../../../shared/ui/date-format';
import { SectionCardComponent } from '../../../shared/ui/section-card/section-card';
import { SCHEDULE_EVENTS } from '../fixtures';

const VIEW_ITEMS: readonly SfButtonGroupItem[] = [
  { value: 'Day', text: 'วัน' },
  { value: 'Week', text: 'สัปดาห์' },
  { value: 'Month', text: 'เดือน' },
];

const SCHEDULE_VIEWS: readonly SfScheduleView[] = ['Day', 'Week', 'Month'];

@Component({
  selector: 'app-showcase-schedule-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SectionCardComponent,
    SfCalendarComponent,
    SfScheduleComponent,
    SfButtonGroupComponent,
    DateThaiPipe,
    DateTimePipe,
  ],
  template: `
    <div class="stack">
      <app-section-card title="ปฏิทินนัดหมาย" subtitle="เลือกวันจากปฏิทิน แล้วสลับมุมมองวัน สัปดาห์ หรือเดือน">
        <div class="toolbar">
          <p class="fine">มุมมอง{{ viewLabel() }}</p>
          <app-sf-button-group [items]="viewItems" [value]="view()" (valueChange)="onView($event)" />
        </div>
        <div class="schedule-layout">
          <div>
            <app-sf-calendar [value]="selected()" motion="none" (valueChange)="onDate($event)" />
            <p class="fine day-label">วันที่เลือก {{ selected() | dateThai }}</p>
            @for (event of dayEvents(); track event.Id) {
              <p class="fine">{{ event.Subject }} · {{ event.StartTime | dateTime }}</p>
            } @empty {
              <p class="fine">วันนี้ไม่มีนัดในชุดตัวอย่าง</p>
            }
          </div>
          <app-sf-schedule
            [events]="events"
            [selectedDate]="selected()"
            [currentView]="view()"
            [views]="scheduleViews"
            height="420px"
          />
        </div>
      </app-section-card>
    </div>
  `,
  styles: `
    .stack { display: grid; gap: var(--space-3-5); min-width: 0; }
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
      align-items: center;
      justify-content: space-between;
      margin-bottom: var(--space-3);
    }
    .schedule-layout {
      display: grid;
      grid-template-columns: 280px minmax(0, 1fr);
      gap: var(--space-3);
      align-items: start;
    }
    .day-label { margin-top: var(--space-2); }
    @media (max-width: 800px) {
      .schedule-layout { grid-template-columns: 1fr; }
    }
  `,
})
export class ShowcaseScheduleScreen {
  protected readonly events = SCHEDULE_EVENTS;
  protected readonly viewItems = VIEW_ITEMS;
  protected readonly scheduleViews = SCHEDULE_VIEWS;
  protected readonly selected = signal(new Date(SCHEDULE_EVENTS[0]!.StartTime));
  protected readonly view = signal<SfScheduleView>('Week');
  protected readonly dayEvents = computed(() =>
    SCHEDULE_EVENTS.filter((event) => sameDay(event.StartTime, this.selected())),
  );
  protected readonly viewLabel = computed(() => {
    const view = this.view();
    if (view === 'Day') return 'รายวัน';
    if (view === 'Month') return 'รายเดือน';
    return 'รายสัปดาห์';
  });

  protected onDate(value: Date | null): void {
    if (value) this.selected.set(value);
  }

  protected onView(value: SfButtonGroupValue): void {
    if (value === 'Day' || value === 'Week' || value === 'Month') this.view.set(value);
  }
}

function sameDay(left: Date, right: Date): boolean {
  return left.getFullYear() === right.getFullYear()
    && left.getMonth() === right.getMonth()
    && left.getDate() === right.getDate();
}
