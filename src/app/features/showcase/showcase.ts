import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { RowSelectEventArgs } from '@syncfusion/ej2-angular-grids';
import { AnimatedNumberComponent } from '../../shared/motion/animated-number';
import { LivePulseComponent } from '../../shared/motion/live-pulse';
import { SfCalendarComponent } from '../../shared/sf/sf-calendar/sf-calendar';
import { SfChartComponent, SfChartSeriesConfig } from '../../shared/sf/sf-chart/sf-chart';
import { SfGridColumn, SfGridComponent, listGridOptions } from '../../shared/sf/sf-grid/sf-grid';
import { SfCheckboxComponent } from '../../shared/sf/sf-checkbox/sf-checkbox';
import { SfDatepickerComponent } from '../../shared/sf/sf-datepicker/sf-datepicker';
import { SfDropdownComponent } from '../../shared/sf/sf-dropdown/sf-dropdown';
import { SfGanttComponent, SfGanttTask } from '../../shared/sf/sf-gantt/sf-gantt';
import { SfKanbanCard, SfKanbanColumn, SfKanbanComponent } from '../../shared/sf/sf-kanban/sf-kanban';
import { SfMessageComponent } from '../../shared/sf/sf-message/sf-message';
import { SfMultiSelectComponent } from '../../shared/sf/sf-multiselect/sf-multiselect';
import { SfNumberComponent } from '../../shared/sf/sf-number/sf-number';
import { SfScheduleComponent, SfScheduleEvent } from '../../shared/sf/sf-schedule/sf-schedule';
import { SfSplitterComponent } from '../../shared/sf/sf-splitter/sf-splitter';
import { SfButtonComponent } from '../../shared/sf/sf-button/sf-button';
import { SfStepperComponent, SfStepperStep } from '../../shared/sf/sf-stepper/sf-stepper';
import { SfTabItem, SfTabsComponent } from '../../shared/sf/sf-tabs/sf-tabs';
import { SfTextboxComponent } from '../../shared/sf/sf-textbox/sf-textbox';
import { SfTooltipComponent } from '../../shared/sf/sf-tooltip/sf-tooltip';
import { BadgeTone } from '../../shared/ui/badge';
import { PersonAvatarComponent } from '../../shared/ui/person-avatar/person-avatar';
import { ProfileCardBadge, ProfileCardComponent, ProfileCardStat } from '../../shared/ui/profile-card/profile-card';
import { DateThaiPipe, DateTimePipe } from '../../shared/ui/date-format';
import { DetailDrawerComponent } from '../../shared/ui/detail-drawer/detail-drawer';
import { KpiStatCardComponent } from '../../shared/ui/kpi-stat/kpi-stat';
import { resolveShowcaseDemo, showcaseNavItems } from './demos';
import { FilterChipsComponent } from '../../shared/ui/filter-chips/filter-chips';
import { FlashMessagesComponent } from '../../shared/ui/flash-messages/flash-messages';
import { FormFieldComponent } from '../../shared/ui/form-field/form-field';
import { LoadingSkeletonComponent } from '../../shared/ui/loading-skeleton/loading-skeleton';
import { PageHeadComponent } from '../../shared/ui/page-head/page-head';
import { PageWorkspaceComponent } from '../../shared/ui/page-workspace/page-workspace';
import { SectionCardComponent } from '../../shared/ui/section-card/section-card';
import { StatusBadgeComponent } from '../../shared/ui/status-badge/status-badge';
import { AsideNavItem, WorkspaceAsidebarComponent } from '../../shared/ui/workspace-asidebar/workspace-asidebar';

interface ShowcasePerson {
  id: string;
  name: string;
  title: string;
  subtitle: string;
  team: string;
  avatarUrl?: string;
  badges: ProfileCardBadge[];
  stats: ProfileCardStat[];
  index: number;
  indexLabel: string;
}

const PORTRAIT = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#0f766e"/><text x="32" y="42" text-anchor="middle" font-size="26" fill="#ffffff" font-family="sans-serif">ม</text></svg>',
)}`;

const SHOWCASE_PEOPLE: ShowcasePerson[] = [
  {
    id: 'p-mala',
    name: 'มาลา ศรีสุข',
    title: 'มาลา ศรีสุข',
    subtitle: 'ออกแบบระบบ',
    team: 'แพลตฟอร์ม',
    avatarUrl: PORTRAIT,
    badges: [{ label: 'ประจำ', tone: 'success' }],
    stats: [
      { label: 'งาน', value: '12' },
      { label: 'ปิด', value: '9' },
    ],
    index: 86,
    indexLabel: '86',
  },
  {
    id: 'p-kan',
    name: 'กันต์ พงษ์ไทย',
    title: 'กันต์ พงษ์ไทย',
    subtitle: 'ประสานงาน',
    team: 'ปฏิบัติการ',
    badges: [{ label: 'ทดลอง', tone: 'warning' }],
    stats: [
      { label: 'งาน', value: '7' },
      { label: 'ปิด', value: '4' },
    ],
    index: 64,
    indexLabel: '64',
  },
  {
    id: 'p-orn',
    name: 'อร ทิพย์',
    title: 'อร ทิพย์',
    subtitle: 'ตรวจเอกสาร',
    team: 'เอกสาร',
    badges: [{ label: 'ประจำ', tone: 'info' }],
    stats: [
      { label: 'งาน', value: '5' },
      { label: 'ปิด', value: '2' },
    ],
    index: 48,
    indexLabel: '48',
  },
];

const KANBAN_COLUMNS: SfKanbanColumn[] = [
  { key: 'todo', header: 'รอดำเนินการ' },
  { key: 'doing', header: 'กำลังทำ' },
  { key: 'done', header: 'เสร็จ' },
];

const KANBAN_CARDS: SfKanbanCard[] = [
  { id: 'K-1', title: 'K-1', status: 'todo', summary: 'ร่างขอบเขตงาน', tags: 'เอกสาร' },
  { id: 'K-2', title: 'K-2', status: 'doing', summary: 'ตรวจแบบฟอร์ม', tags: 'ฟอร์ม' },
  { id: 'K-3', title: 'K-3', status: 'done', summary: 'สรุปรายงานประจำสัปดาห์', tags: 'รายงาน' },
  { id: 'K-4', title: 'K-4', status: 'todo', summary: 'จัดลำดับงานไตรมาส', tags: 'วางแผน' },
  { id: 'K-5', title: 'K-5', status: 'doing', summary: 'เทียบรายการซ้ำ', tags: 'ข้อมูล' },
];

const SCHEDULE_EVENTS: SfScheduleEvent[] = [
  { Id: 1, Subject: 'ประชุมเช้า', StartTime: new Date(2026, 11, 11, 9, 0), EndTime: new Date(2026, 11, 11, 10, 30) },
  { Id: 2, Subject: 'ตรวจเอกสาร', StartTime: new Date(2026, 11, 11, 13, 0), EndTime: new Date(2026, 11, 11, 15, 0) },
  { Id: 3, Subject: 'สรุปสัปดาห์', StartTime: new Date(2026, 11, 12, 11, 0), EndTime: new Date(2026, 11, 12, 12, 0) },
  { Id: 4, Subject: 'วางแผนสัปดาห์ถัดไป', StartTime: new Date(2026, 11, 14, 9, 30), EndTime: new Date(2026, 11, 14, 11, 0) },
];

const BOARD_ITEMS = [
  { id: 'r1', title: 'ร่างขอบเขต', owner: 'มาลา', note: 'รอตรวจถ้อยคำ' },
  { id: 'r2', title: 'แบบฟอร์มขอใช้', owner: 'กันต์', note: 'เพิ่มช่องวันที่' },
  { id: 'r3', title: 'รายงานประจำสัปดาห์', owner: 'อร', note: 'สรุปตัวเลข' },
];

const WIZARD_STEPS: SfStepperStep[] = [
  { label: 'ข้อมูล', iconCss: 'e-icons e-edit', text: '1' },
  { label: 'ตรวจทาน', iconCss: 'e-icons e-description', text: '2' },
  { label: 'ยืนยัน', iconCss: 'e-icons e-check', text: '3' },
];

const GANTT_TASKS: SfGanttTask[] = [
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
  selector: 'app-showcase-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PageWorkspaceComponent,
    PageHeadComponent,
    SectionCardComponent,
    StatusBadgeComponent,
    FilterChipsComponent,
    FormFieldComponent,
    FlashMessagesComponent,
    LoadingSkeletonComponent,
    LivePulseComponent,
    AnimatedNumberComponent,
    SfTextboxComponent,
    SfDropdownComponent,
    SfDatepickerComponent,
    SfTooltipComponent,
    SfMessageComponent,
    SfCheckboxComponent,
    SfNumberComponent,
    SfMultiSelectComponent,
    SfChartComponent,
    SfGridComponent,
    DetailDrawerComponent,
    KpiStatCardComponent,
    PersonAvatarComponent,
    ProfileCardComponent,
    SfKanbanComponent,
    SfCalendarComponent,
    SfScheduleComponent,
    SfSplitterComponent,
    SfStepperComponent,
    SfGanttComponent,
    SfButtonComponent,
    SfTabsComponent,
    WorkspaceAsidebarComponent,
    DateThaiPipe,
    DateTimePipe,
  ],
  template: `
    <app-page-workspace
      asideMode="left-nav"
      asideTitle="เดโม"
      asideSubtitle="เปิดทีละชิ้น"
      [asideWidth]="248"
      [navItems]="demoNav"
      [activeNavId]="demo()"
      (activeNavChange)="openDemo($event)"
    >
      <div head>
        <app-page-head title="ชุดคอมโพเนนต์" [description]="demoLabel()" breadcrumb="พื้นที่ทำงาน" />
      </div>
      <div main class="kit">
        @switch (demo()) {
          @case ('surface') {
        <app-section-card title="ป้ายสถานะ" [delay]="0" glowTone="primary">
          <div class="row">
            @for (tone of tones; track tone) {
              <app-status-badge [label]="tone" [tone]="tone" />
            }
            <app-live-pulse label="สด" />
            <app-animated-number [value]="128" suffix=" รายการ" />
          </div>
        </app-section-card>

        <app-section-card title="ปุ่มตามความหมาย" [delay]="30">
          <div class="row">
            <app-sf-button content="สำเร็จ" variant="success" [stateMotion]="true" />
            <app-sf-button content="ข้อมูล" variant="info" [stateMotion]="true" />
            <app-sf-button content="เตือน" variant="warning" [stateMotion]="true" />
            <app-sf-button content="ม่วง" cssClass="e-btn-violet" [stateMotion]="true" />
            <app-sf-button content="เขียวอมฟ้า" cssClass="e-btn-teal" [stateMotion]="true" />
            <app-sf-button content="เส้นขอบสำเร็จ" variant="success" cssClass="e-outline" [stateMotion]="true" />
            <app-sf-button content="เส้นขอบเตือน" variant="warning" cssClass="e-outline" [stateMotion]="true" />
            <app-sf-button content="เส้นขอบม่วง" cssClass="e-outline e-btn-violet" [stateMotion]="true" />
            <app-sf-tooltip content="คำอธิบายสั้น ๆ ของปุ่มนี้" position="TopCenter">
              <app-sf-button content="ชี้เพื่อดูคำใบ้" variant="info" cssClass="e-outline" [stateMotion]="true" />
            </app-sf-tooltip>
          </div>
        </app-section-card>

        <app-section-card title="ชิปกรอง" [delay]="45" [refreshKey]="chip()">
          <app-filter-chips [options]="chipOptions" [value]="chip()" (valueChange)="chip.set($event)" />
        </app-section-card>

        <app-section-card title="ข้อความในหน้า" [delay]="110" glowTone="ai">
          <div class="stack">
            <app-sf-message content="บันทึกแบบร่างแล้ว" severity="Success" />
            <app-sf-message content="ตรวจข้อมูลก่อนส่งต่อ" severity="Warning" variant="Outlined" [compact]="true" />
            <app-sf-message [content]="messageText()" severity="Info" [dismissible]="true" (closed)="messageText.set('ปิดข้อความแล้ว — กดรีเฟรชหน้าเพื่อดูอีกครั้ง')" />
            <app-flash-messages message="ข้อความแฟลชของเชลล์ ใช้คู่กับข้อความ Syncfusion ได้" tone="info" />
            <app-loading-skeleton variant="card" [count]="2" />
          </div>
        </app-section-card>
          }
          @case ('forms') {
        <app-section-card title="ฟอร์ม" subtitle="ช่องกรอกตัวอย่าง" variant="nested" [delay]="90">
          <div class="form-grid">
            <app-form-field label="ชื่อ" hint="ตัวอย่างช่องข้อความ">
              <app-sf-textbox placeholder="พิมพ์ชื่อ" />
            </app-form-field>
            <app-form-field label="สถานะ">
              <app-sf-dropdown [data]="statuses" value="draft" />
            </app-form-field>
            <app-form-field label="วันที่">
              <app-sf-datepicker />
            </app-form-field>
            <app-form-field label="จำนวน" [hint]="'ค่าปัจจุบัน ' + qty()">
              <app-sf-number [value]="qty()" preset="int" [min]="0" [max]="99" (valueChange)="qty.set($event)" />
            </app-form-field>
            <app-form-field label="แท็ก" hint="เลือกได้หลายรายการ">
              <app-sf-multiselect [items]="tags" [value]="picked()" placeholder="เลือกแท็ก" (valueChange)="picked.set($event)" />
            </app-form-field>
            <div class="check-row">
              <app-sf-checkbox label="แจ้งเตือนเมื่อสถานะเปลี่ยน" [checked]="notify()" (checkedChange)="notify.set($event)" />
            </div>
          </div>
          <p class="fine">ตัวอย่างวันที่ {{ sampleIso | dateThai }} · {{ sampleIso | dateTime }}</p>
        </app-section-card>
          }
          @case ('grid') {
        <app-section-card title="ตาราง" subtitle="ตารางจำลอง">
          <app-sf-grid [data]="gridRows" [columns]="gridColumns" [options]="gridOptions" (rowSelected)="onGridRow($event)" />
          <p class="fine">แถวที่เลือก: {{ gridPick() || 'ยังไม่เลือก' }}</p>
        </app-section-card>
          }
          @case ('drawer') {
        <app-section-card title="ลิ้นชัก" subtitle="รายละเอียดด้านข้าง ไม่ผูกกับหน้ารายการ">
          <app-sf-button content="เปิดรายละเอียด" variant="primary" [stateMotion]="true" (clicked)="drawerOpen.set(true)" />
          <app-detail-drawer
            [open]="drawerOpen()"
            title="ร่างขอบเขต"
            subtitle="มาลา · แพลตฟอร์ม"
            width="420px"
            (close)="drawerOpen.set(false)"
          >
            <p>รายละเอียดตัวอย่างของรายการจำลอง ปิดได้จากปุ่มหรือพื้นหลัง</p>
            <app-status-badge label="ร่าง" tone="secondary" />
            <div footer>
              <app-sf-button content="ปิด" [stateMotion]="true" (clicked)="drawerOpen.set(false)" />
            </div>
          </app-detail-drawer>
        </app-section-card>
          }
          @case ('kpi') {
        <app-section-card title="ตัวชี้วัด" subtitle="การ์ดตัวเลขจำลอง">
          <div class="kpi-grid">
            <app-kpi-stat title="กำลังทำ" [value]="17" hint="รายการเปิด" accent="info" layout="icon-end" iconCss="e-icons e-edit" trendValue="+3" trendDirection="up" trendLabel="เทียบสัปดาห์ก่อน" [progress]="48" [sparklineData]="openSpark" />
            <app-kpi-stat title="เสร็จแล้ว" [value]="40" hint="ปิดในรอบนี้" accent="success" layout="icon-end" iconCss="e-icons e-check" badge="เป้า" badgeTone="success" trendValue="+6" trendDirection="up" [progress]="76" [sparklineData]="doneSpark" />
            <app-kpi-stat title="รอตรวจ" [value]="6" hint="รอผู้ดูแล" accent="warning" layout="icon-start" iconCss="e-icons e-clock" trendValue="-1" trendDirection="down" [progress]="22" [sparklineData]="reviewSpark" sparklineType="Line" />
            <app-kpi-stat title="สมาชิก" [value]="9" hint="ในทีมตัวอย่าง" accent="violet" layout="stack" iconCss="e-icons e-people" trendValue="คงที่" trendDirection="flat" [sparklineData]="teamSpark" sparklineType="Column" />
          </div>
        </app-section-card>
          }
          @case ('charts') {
        <app-section-card title="กราฟหลายชุด" subtitle="พื้นที่และเส้น" [delay]="120">
          <app-sf-chart [series]="areaSeries" height="240px" motion="none" />
        </app-section-card>
          }
          @case ('tabs') {
        <app-section-card title="แท็บ" subtitle="เลื่อนในแนวนอนเมื่อจอแคบ" [delay]="140" [refreshKey]="hubTab()">
          <app-sf-tabs [items]="hubTabItems" [selected]="hubTabIndex()" [stateMotion]="true" (selectedChange)="onHubTab($event)" />
        </app-section-card>
          }
          @case ('workspace') {
        <app-section-card title="พื้นที่ทำงานแบบแถบซ้าย" subtitle="เมนูย่อยของหน้า" [delay]="160">
          <app-workspace-asidebar
            mode="left-nav"
            asideTitle="หมวด"
            asideSubtitle="ตัวอย่างเมนูย่อย"
            [asideWidth]="220"
            [navItems]="hubNav"
            [activeNavId]="hubNavId()"
            (activeNavChange)="hubNavId.set($event)"
          >
            <div main>
              <p>เนื้อหาของ «{{ hubNavLabel() }}» อยู่ในคอลัมน์หลักคอลัมน์เดียว ส่วนเมนูอยู่ชิดซ้ายและเลื่อนตามหน้า</p>
            </div>
          </app-workspace-asidebar>
        </app-section-card>
          }
          @case ('avatar') {
        <app-section-card title="อวาตาร์" subtitle="ข้อมูลบุคคลจำลอง">
          <div class="row">
            @for (size of avatarSizes; track size) {
              <app-person-avatar [personId]="people[0].id" [name]="people[0].name" [size]="size" />
            }
            <app-person-avatar
              [personId]="people[0].id"
              [name]="people[0].name"
              [avatarUrl]="people[0].avatarUrl"
              size="md"
              [showName]="true"
              [subtitle]="people[0].subtitle"
            />
            <app-person-avatar name="ยังไม่ระบุ" size="md" [showName]="true" subtitle="ไม่มีรหัส" />
          </div>
        </app-section-card>
          }
          @case ('profile') {
        <app-section-card title="โปรไฟล์" subtitle="รายการ การ์ด และแผง" [refreshKey]="selectedPersonId()">
          <div class="people-stack">
            @for (person of people; track person.id) {
              <app-profile-card
                variant="list"
                [personId]="person.id"
                [name]="person.name"
                [avatarUrl]="person.avatarUrl"
                [title]="person.title"
                [subtitle]="person.subtitle"
                [team]="person.team"
                [index]="person.index"
                [indexLabel]="person.indexLabel"
                [selected]="selectedPersonId() === person.id"
                [interactive]="true"
                (activate)="selectedPersonId.set(person.id)"
              />
            }
          </div>
          <div class="people-grid">
            @for (person of people; track person.id) {
              <app-profile-card
                variant="card"
                [personId]="person.id"
                [name]="person.name"
                [avatarUrl]="person.avatarUrl"
                [title]="person.title"
                [subtitle]="person.subtitle"
                [team]="person.team"
                [badges]="person.badges"
                [stats]="person.stats"
                [cta]="selectedPersonId() === person.id ? 'กำลังดู' : 'เลือก'"
                [selected]="selectedPersonId() === person.id"
                [interactive]="true"
                (activate)="selectedPersonId.set(person.id)"
              />
            }
          </div>
          @if (selectedPerson(); as person) {
            <app-profile-card
              variant="panel"
              [personId]="person.id"
              [name]="person.name"
              [avatarUrl]="person.avatarUrl"
              [title]="person.title"
              [subtitle]="person.subtitle"
              [team]="person.team"
              [badges]="person.badges"
              [stats]="person.stats"
              [index]="person.index"
              [indexLabel]="person.indexLabel"
              meterLabel="ระดับ"
            />
          }
        </app-section-card>
          }
          @case ('kanban') {
        <app-section-card title="คัมบัง" subtitle="ลากการ์ดระหว่างคอลัมน์ได้" [delay]="190">
          <app-sf-kanban [columns]="kanbanColumns" [cards]="kanbanCards" />
        </app-section-card>
          }
          @case ('schedule') {
        <app-section-card title="ปฏิทินและกำหนดการ" subtitle="กิจกรรมจำลอง ดูอย่างเดียว" [delay]="210">
          <div class="board-split">
            <div>
              <app-sf-calendar [value]="boardDate()" (valueChange)="onBoardDate($event)" />
              <p class="fine">วันที่เลือก {{ boardDate() | dateThai }}</p>
            </div>
            <app-sf-schedule [events]="scheduleEvents" [selectedDate]="boardDate()" height="460px" />
          </div>
        </app-section-card>
          }
          @case ('splitter') {
        <app-section-card title="ตัวแบ่งและขั้นตอน" subtitle="รายการซ้าย ตัวช่วยหลายขั้นด้านขวา" [delay]="230" [refreshKey]="wizardStep()">
          <app-sf-splitter height="340px" masterSize="38%" masterMin="180px">
            <div master class="master-list">
              @for (item of boardItems; track item.id) {
                <app-sf-button
                  [content]="item.title + ' · ' + item.owner"
                  variant="outline"
                  [cssClass]="boardId() === item.id ? 'master-btn is-on' : 'master-btn'"
                  [stateMotion]="true"
                  (clicked)="pickBoard(item.id)"
                />
              }
            </div>
            <div detail>
              @if (activeBoard(); as item) {
                <app-sf-stepper [steps]="wizardSteps" [activeStep]="wizardStep()" (activeStepChange)="onWizard($event)" />
                <div class="wizard-body">
                  @if (wizardStep() === 0) {
                    <p>ขั้นข้อมูลของ «{{ item.title }}» — {{ item.note }}</p>
                  } @else if (wizardStep() === 1) {
                    <p>ตรวจทานกับ {{ item.owner }} ก่อนส่งต่อ</p>
                  } @else {
                    <p>ยืนยันแบบร่างนี้ในหน้าเดโม ไม่มีการบันทึกจริง</p>
                  }
                </div>
                <div class="wizard-actions">
                  <app-sf-button content="ย้อนกลับ" variant="outline" [disabled]="wizardStep() === 0" [stateMotion]="true" (clicked)="wizardStep.set(wizardStep() - 1)" />
                  <app-sf-button content="ถัดไป" variant="primary" [disabled]="wizardStep() === wizardSteps.length - 1" [stateMotion]="true" (clicked)="wizardStep.set(wizardStep() + 1)" />
                </div>
              }
            </div>
          </app-sf-splitter>
        </app-section-card>
          }
          @case ('gantt') {
        <app-section-card title="แกนต์" subtitle="งานโครงการจำลอง" [delay]="250">
          <app-sf-gantt [tasks]="ganttTasks" [projectStart]="ganttStart" [projectEnd]="ganttEnd" />
        </app-section-card>
          }
        }
      </div>
    </app-page-workspace>
  `,
  styles: `
    .kit { display: grid; gap: 14px; }
    .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .stack { display: grid; gap: 10px; }
    .form-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
    .kpi-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .check-row { display: flex; align-items: center; min-height: 40px; }
    .people-stack { display: grid; gap: 8px; margin-top: 12px; }
    .people-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-top: 12px; }
    .board-split { display: grid; grid-template-columns: 280px minmax(0, 1fr); gap: 12px; align-items: start; }
    .master-list { display: grid; gap: 8px; }
    .master-list app-sf-button { display: block; width: 100%; }
    .master-list ::ng-deep .e-btn { width: 100%; justify-content: flex-start; }
    .master-list ::ng-deep .master-btn.is-on { box-shadow: inset 0 0 0 1px var(--color-sf-primary, var(--primary)); }
    .wizard-body { margin-top: 12px; }
    .wizard-actions { display: flex; gap: 8px; margin-top: 12px; }
    @media (max-width: 800px) {
      .form-grid, .people-grid, .board-split, .kpi-grid { grid-template-columns: 1fr; }
    }
  `,
})
export class ShowcasePage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly demo = signal(resolveShowcaseDemo(this.route.snapshot.paramMap.get('demo')));
  protected readonly demoNav: AsideNavItem[] = showcaseNavItems();
  protected readonly chip = signal('a');
  protected readonly qty = signal(4);
  protected readonly notify = signal(true);
  protected readonly picked = signal<string[]>(['ops']);
  protected readonly messageText = signal('ข้อความนี้ปิดได้');
  protected readonly hubTab = signal('overview');
  protected readonly hubNavId = signal('overview');
  protected readonly sampleIso = '2026-12-11T09:30:00';
  protected readonly chipOptions = [
    { id: 'a', label: 'ทั้งหมด', count: 12 },
    { id: 'b', label: 'ใช้งาน', count: 7 },
    { id: 'c', label: 'พัก', count: 5 },
  ];
  protected readonly tones: BadgeTone[] = ['primary', 'info', 'success', 'warning', 'danger', 'teal', 'violet', 'coral'];
  protected readonly statuses = [
    { id: 'draft', text: 'ร่าง' },
    { id: 'doing', text: 'กำลังทำ' },
    { id: 'done', text: 'เสร็จ' },
  ];
  protected readonly tags = [
    { text: 'ปฏิบัติการ', value: 'ops' },
    { text: 'เอกสาร', value: 'docs' },
    { text: 'การเงิน', value: 'finance' },
  ];
  protected readonly hubTabItems: SfTabItem[] = [
    { id: 'overview', text: 'ภาพรวม', iconCss: 'e-icons e-home', content: 'กำลังดูหมวด ภาพรวม' },
    { id: 'forms', text: 'ฟอร์ม', iconCss: 'e-icons e-edit', content: 'กำลังดูหมวด ฟอร์ม' },
    { id: 'lists', text: 'รายการ', iconCss: 'e-icons e-table', content: 'กำลังดูหมวด รายการ' },
    { id: 'reports', text: 'รายงาน', iconCss: 'e-icons e-chart', content: 'กำลังดูหมวด รายงาน' },
    { id: 'people', text: 'บุคคล', iconCss: 'e-icons e-people', content: 'กำลังดูหมวด บุคคล' },
  ];
  protected readonly hubTabIndex = computed(() => {
    const index = this.hubTabItems.findIndex((tab) => tab.id === this.hubTab());
    return index < 0 ? 0 : index;
  });
  protected readonly hubNav: AsideNavItem[] = [
    { id: 'overview', label: 'ภาพรวม', description: 'สรุปสั้น', icon: 'e-icons e-home', badge: 2, badgeTone: 'primary' },
    { id: 'forms', label: 'ฟอร์ม', description: 'ช่องกรอก', icon: 'e-icons e-edit' },
    { id: 'lists', label: 'รายการ', description: 'ตาราง', icon: 'e-icons e-table', badge: 9, badgeTone: 'success' },
  ];
  protected readonly areaSeries: SfChartSeriesConfig[] = [
    {
      type: 'Area',
      dataSource: [
        { x: 'จ.', y: 12, z: 8 },
        { x: 'อ.', y: 18, z: 11 },
        { x: 'พ.', y: 15, z: 14 },
        { x: 'พฤ.', y: 22, z: 16 },
        { x: 'ศ.', y: 19, z: 18 },
      ],
      xName: 'x',
      yName: 'y',
      name: 'เข้าชม',
      fill: '#3154cc',
    },
    {
      type: 'Line',
      dataSource: [
        { x: 'จ.', y: 12, z: 8 },
        { x: 'อ.', y: 18, z: 11 },
        { x: 'พ.', y: 15, z: 14 },
        { x: 'พฤ.', y: 22, z: 16 },
        { x: 'ศ.', y: 19, z: 18 },
      ],
      xName: 'x',
      yName: 'z',
      name: 'สำเร็จ',
      fill: '#0d9488',
    },
  ];
  protected readonly avatarSizes = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
  protected readonly selectedPersonId = signal(SHOWCASE_PEOPLE[0].id);
  protected readonly people = SHOWCASE_PEOPLE;
  protected readonly boardDate = signal(new Date(2026, 11, 11));
  protected readonly kanbanColumns = KANBAN_COLUMNS;
  protected readonly kanbanCards = KANBAN_CARDS;
  protected readonly scheduleEvents = SCHEDULE_EVENTS;
  protected readonly boardItems = BOARD_ITEMS;
  protected readonly boardId = signal(BOARD_ITEMS[0].id);
  protected readonly wizardStep = signal(0);
  protected readonly wizardSteps = WIZARD_STEPS;
  protected readonly ganttTasks = GANTT_TASKS;
  protected readonly ganttStart = new Date(2026, 11, 8);
  protected readonly ganttEnd = new Date(2026, 11, 26);
  protected readonly drawerOpen = signal(false);
  protected readonly gridPick = signal('');
  protected readonly gridRows = [
    { id: 'A-1', title: 'ร่างขอบเขต', status: 'ร่าง', progress: 20, owner: 'มาลา' },
    { id: 'A-2', title: 'ตรวจแบบฟอร์ม', status: 'กำลังทำ', progress: 55, owner: 'กันต์' },
    { id: 'A-3', title: 'สรุปรายสัปดาห์', status: 'รอตรวจ', progress: 80, owner: 'อร' },
    { id: 'A-4', title: 'เทียบรายการซ้ำ', status: 'เสร็จ', progress: 100, owner: 'มาลา' },
  ];
  protected readonly gridColumns: SfGridColumn[] = [
    { field: 'id', headerText: 'รหัส', width: 90, isPrimaryKey: true },
    { field: 'title', headerText: 'รายการ', width: 180 },
    { field: 'status', headerText: 'สถานะ', width: 120, cellType: 'badge' },
    { field: 'progress', headerText: 'คืบหน้า', width: 150, cellType: 'progress' },
    { field: 'owner', headerText: 'ผู้ดูแล', width: 120 },
  ];
  protected readonly gridOptions = listGridOptions({ pageSize: 5, height: 280, motion: 'none' });
  protected readonly openSpark = [8, 11, 9, 14, 12, 15, 17];
  protected readonly doneSpark = [5, 9, 7, 11, 13, 16, 18];
  protected readonly reviewSpark = [4, 6, 5, 7, 6, 5, 6];
  protected readonly teamSpark = [8, 8, 9, 9, 9, 9, 9];

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const raw = params.get('demo');
      const id = resolveShowcaseDemo(raw);
      this.demo.set(id);
      if (id !== 'drawer') this.drawerOpen.set(false);
      if (raw && raw !== id) {
        void this.router.navigate(['/showcase', id], { replaceUrl: true });
      }
    });
  }

  protected openDemo(id: string): void {
    if (id === this.demo()) return;
    void this.router.navigate(['/showcase', id]);
  }

  protected demoLabel(): string {
    return this.demoNav.find((item) => item.id === this.demo())?.description ?? 'เลือกเดโมจากเมนูซ้าย';
  }

  protected selectedPerson() {
    return this.people.find((person) => person.id === this.selectedPersonId()) ?? this.people[0];
  }

  protected activeBoard() {
    return this.boardItems.find((item) => item.id === this.boardId()) ?? this.boardItems[0];
  }

  protected onGridRow(event: RowSelectEventArgs): void {
    const data = event.data as { title?: string } | undefined;
    this.gridPick.set(data?.title ?? '');
  }

  protected onBoardDate(value: Date | null): void {
    if (value) this.boardDate.set(value);
  }

  protected pickBoard(id: string): void {
    this.boardId.set(id);
    this.wizardStep.set(0);
  }

  protected onWizard(step: number): void {
    if (step >= 0 && step < this.wizardSteps.length) this.wizardStep.set(step);
  }

  protected onHubTab(index: number): void {
    const id = this.hubTabItems[index]?.id;
    if (id) this.hubTab.set(id);
  }

  protected hubNavLabel(): string {
    return this.hubNav.find((item) => item.id === this.hubNavId())?.label ?? '';
  }
}
