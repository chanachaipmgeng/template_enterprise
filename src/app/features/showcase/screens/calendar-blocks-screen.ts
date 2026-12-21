import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  CalendarLeaveTimelineComponent,
  CalendarMeetingListComponent,
  CalendarQuickViewComponent,
  CalendarTodoListComponent,
  startOfDay,
  type CalendarEvent,
  type CalendarLeave,
  type CalendarPerson,
  type CalendarTask,
} from '../../../shared/ui';

interface CalendarCase {
  id: string;
  title: string;
  description: string;
  snippet: string;
}

const CASES: readonly CalendarCase[] = [
  {
    id: 'quick',
    title: 'ปฏิทินดูด่วนพร้อมตารางของวัน',
    description:
      'ตารางเดือนมีจุดบอกวันที่มีนัด เลือกวันแล้วรายการด้านข้างไล่เข้าทีละแถว แต่ละแถวบอกช่วงเวลา ชื่อนัด และผู้ร่วมประชุม',
    snippet: `<app-calendar-quick-view title="ตารางนัดหมาย" [events]="events" [(selected)]="day" (eventSelect)="open($event)" />`,
  },
  {
    id: 'meetings',
    title: 'ปฏิทินพร้อมรายการประชุม',
    description: 'รายการของวันที่เลือกบอกเวลาเริ่ม ความยาว และป้ายออนไลน์หรือห้องประชุม ประชุมออนไลน์มีปุ่มเข้าร่วม',
    snippet: `<app-calendar-meeting-list title="ประชุมของฉัน" [meetings]="meetings" (join)="join($event)" />`,
  },
  {
    id: 'todo',
    title: 'ปฏิทินพร้อมรายการงานที่ต้องทำ',
    description:
      'ติ๊กงานเพื่อให้ขีดฆ่าไล่ตามและแถบความคืบหน้านับขึ้น ปุ่มเพิ่มงานเปิดช่องกรอกหนึ่งบรรทัด งานใหม่ผูกกับวันที่เลือก',
    snippet: `<app-calendar-todo-list title="งานของฉัน" [(tasks)]="tasks" (taskToggle)="onToggle($event)" (taskAdd)="onAdd($event)" />`,
  },
  {
    id: 'leave',
    title: 'ไทม์ไลน์การลา',
    description:
      'รายการลาเรียงตามเดือน จุดสีบอกสถานะอนุมัติ รออนุมัติ หรือไม่อนุมัติ เลือกวันบนตารางเพื่อเน้นรายการที่ครอบคลุมวันนั้น',
    snippet: `<app-calendar-leave-timeline title="ประวัติการลา" [leaves]="leaves" [(selected)]="day" />`,
  },
];

const TODAY = startOfDay(new Date());

/** A day counted from today, so the demo always has items near the current date. */
function day(offset: number): Date {
  return new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + offset);
}

const PEOPLE: Record<string, CalendarPerson> = {
  somchai: { id: 'somchai', name: 'สมชาย ใจดี' },
  wipa: { id: 'wipa', name: 'วิภา ศรีสุข' },
  thanakorn: { id: 'thanakorn', name: 'ธนากร ทองดี' },
  napa: { id: 'napa', name: 'นภา รุ่งเรือง' },
};

const EVENTS: CalendarEvent[] = [
  { id: 'e1', title: 'ประชุมทีมประจำสัปดาห์', date: day(0), start: '10:00', end: '11:00', people: [PEOPLE['somchai']!, PEOPLE['wipa']!] },
  { id: 'e2', title: 'ทบทวนแบบหน้าจอใหม่', date: day(0), start: '13:30', end: '14:30', people: [PEOPLE['thanakorn']!, PEOPLE['napa']!, PEOPLE['wipa']!] },
  { id: 'e3', title: 'สัมภาษณ์ผู้สมัครตำแหน่งนักพัฒนา', date: day(1), start: '09:00', end: '10:00', people: [PEOPLE['napa']!] },
  { id: 'e4', title: 'สรุปงานรายเดือน', date: day(2), start: '15:00', end: '16:30', people: [PEOPLE['somchai']!, PEOPLE['thanakorn']!] },
  { id: 'e5', title: 'อบรมความปลอดภัยข้อมูล', date: day(5), start: '09:30', end: '12:00', people: [PEOPLE['wipa']!, PEOPLE['napa']!] },
  { id: 'e6', title: 'ส่งมอบงานให้ลูกค้า', date: day(-2), start: '11:00', end: '12:00', people: [PEOPLE['somchai']!] },
];

const MEETINGS: CalendarEvent[] = [
  { id: 'm1', title: 'สแตนด์อัปประจำวัน', date: day(0), start: '09:30', end: '09:45', online: true },
  { id: 'm2', title: 'วางแผนสปรินต์', date: day(0), start: '11:00', end: '12:30', place: 'ห้องประชุม 3 ชั้น 2' },
  { id: 'm3', title: 'นำเสนอผลงานให้ผู้บริหาร', date: day(0), start: '14:00', end: '15:00', online: true },
  { id: 'm4', title: 'ทบทวนงบประมาณไตรมาส', date: day(1), start: '10:00', end: '11:30', place: 'ห้องประชุมใหญ่' },
  { id: 'm5', title: 'ประชุมกับพาร์ทเนอร์', date: day(3), start: '16:00', end: '17:00', online: true },
];

const TASKS: CalendarTask[] = [
  { id: 't1', title: 'อ่านเอกสารข้อกำหนดระบบใหม่', date: day(0), start: '09:00', end: '11:00', done: true },
  { id: 't2', title: 'ประชุมกับลูกค้า', date: day(0), start: '12:00', end: '12:30', done: false },
  { id: 't3', title: 'พบเพื่อนร่วมงานช่วงพัก', date: day(0), start: '13:00', end: '14:00', done: false },
  { id: 't4', title: 'พักดื่มกาแฟ', date: day(0), start: '16:00', end: '16:30', done: true },
  { id: 't5', title: 'ทานข้าวเย็นกับครอบครัว', date: day(0), start: '20:00', end: '21:00', done: false },
  { id: 't6', title: 'เตรียมสไลด์นำเสนอ', date: day(1), start: '10:00', end: '12:00', done: false },
  { id: 't7', title: 'ตอบอีเมลที่ค้าง', date: day(1), start: '15:00', end: '16:00', done: false },
];

const LEAVES: CalendarLeave[] = [
  { id: 'l1', date: day(-12), type: 'ลาป่วย', status: 'approved', note: 'ใบรับรองแพทย์แนบแล้ว' },
  { id: 'l2', date: day(4), endDate: day(6), type: 'ลาพักร้อน', status: 'approved', note: 'เดินทางไปเชียงใหม่' },
  { id: 'l3', date: day(11), type: 'ลากิจ', status: 'pending', note: 'ธุระส่วนตัว' },
  { id: 'l4', date: day(24), endDate: day(26), type: 'ลาพักร้อน', status: 'pending' },
  { id: 'l5', date: day(38), type: 'ลากิจ', status: 'rejected', note: 'ตรงกับวันส่งมอบงาน' },
];

@Component({
  selector: 'app-showcase-calendar-blocks-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CalendarQuickViewComponent,
    CalendarMeetingListComponent,
    CalendarTodoListComponent,
    CalendarLeaveTimelineComponent,
  ],
  template: `
    <div class="ui-stack cal-gallery">
      <p class="ui-lead">
        บล็อกปฏิทินใน <code>shared/ui/calendar</code> ใช้ <code>app-sf-calendar</code> เป็นตารางเดือน มีจุดบอกวันที่มีรายการ
        รายการของแต่ละวันไล่เข้าทีละแถว และตัวเลขนับขึ้นเมื่อบล็อกเลื่อนเข้าจอ การเคลื่อนไหวหยุดเองเมื่อผู้ใช้ลดการเคลื่อนไหว
      </p>

      @for (c of cases; track c.id) {
        <section class="cal-case" [attr.aria-labelledby]="'cal-' + c.id">
          <div class="cal-meta">
            <h3 class="cal-title" [id]="'cal-' + c.id">{{ c.title }}</h3>
            <p class="ui-header-sub">{{ c.description }}</p>
          </div>

          <div class="cal-demo">
            <!-- A block starts when it scrolls into view, so its rise and count-up are seen. -->
            @defer (on viewport) {
              @switch (c.id) {
                @case ('quick') {
                  <app-calendar-quick-view
                    title="ตารางนัดหมาย"
                    subtitle="เลือกวันเพื่อดูนัดของวันนั้น"
                    [events]="events"
                    (eventSelect)="log(c.id, 'เปิดนัด › ' + $event.title)"
                  />
                }
                @case ('meetings') {
                  <app-calendar-meeting-list
                    title="ประชุมของฉัน"
                    subtitle="ประชุมออนไลน์กดเข้าร่วมได้จากรายการ"
                    [meetings]="meetings"
                    (join)="log(c.id, 'เข้าร่วม › ' + $event.title)"
                  />
                }
                @case ('todo') {
                  <app-calendar-todo-list
                    title="งานของฉัน"
                    subtitle="ติ๊กเมื่อทำเสร็จ หรือเพิ่มงานใหม่ในวันที่เลือก"
                    [(tasks)]="tasks"
                    (taskToggle)="log(c.id, ($event.done ? 'ทำเสร็จ › ' : 'เปิดงานอีกครั้ง › ') + $event.id)"
                    (taskAdd)="log(c.id, 'เพิ่มงาน › ' + $event.title)"
                  />
                }
                @case ('leave') {
                  <app-calendar-leave-timeline title="ประวัติการลา" subtitle="เรียงตามเดือน" [leaves]="leaves" />
                }
              }
            } @placeholder {
              <div class="cal-hold"></div>
            }
          </div>

          <p class="cal-last" aria-live="polite">
            <span class="ui-eyebrow">เหตุการณ์ล่าสุด</span>
            {{ eventLog()[c.id] || 'ยังไม่มี' }}
          </p>
          <details class="cal-code">
            <summary>วิธีใช้</summary>
            <pre><code>{{ c.snippet }}</code></pre>
          </details>
        </section>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .cal-gallery { --ui-gap: var(--space-6); }
    .cal-case { display: grid; gap: var(--space-2); min-width: 0; }
    .cal-meta { display: grid; gap: var(--space-0-5); }
    .cal-title { margin: 0; font-size: var(--text-lg); }
    .cal-demo { min-width: 0; }
    .cal-hold { min-height: 420px; }
    .cal-last { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .cal-code summary { cursor: pointer; color: var(--muted); font-size: var(--text-sm); }
    .cal-code pre {
      margin: var(--space-2) 0 0;
      padding: var(--space-3);
      overflow-x: auto;
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-md);
      background: color-mix(in oklab, var(--surface-glass) 88%, transparent);
      font-size: var(--text-sm);
    }
  `,
})
export class ShowcaseCalendarBlocksScreen {
  protected readonly cases = CASES;
  protected readonly events = EVENTS;
  protected readonly meetings = MEETINGS;
  protected readonly leaves = LEAVES;
  protected readonly tasks = signal<CalendarTask[]>(TASKS);
  protected readonly eventLog = signal<Record<string, string>>({});

  protected log(caseId: string, text: string): void {
    this.eventLog.update((current) => ({ ...current, [caseId]: text }));
  }
}
