import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  HeaderAction,
  HeaderActionEvent,
  HeaderDateRange,
  HeaderFilter,
  HeaderFilterValues,
  HeaderPerson,
  HeaderSelectOption,
  HeaderTab,
  resolveRangePreset,
} from '../../../shared/ui';
import type { BreadcrumbItem } from '../../../shared/ui/breadcrumb/breadcrumb';
import { HeaderCrumbActionsComponent } from '../../../shared/ui/page-header/variants/header-crumb-actions';
import { HeaderCrumbCollabComponent } from '../../../shared/ui/page-header/variants/header-crumb-collab';
import { HeaderCrumbFilterComponent } from '../../../shared/ui/page-header/variants/header-crumb-filter';
import { HeaderCrumbStatusComponent } from '../../../shared/ui/page-header/variants/header-crumb-status';
import { HeaderCrumbTabsComponent } from '../../../shared/ui/page-header/variants/header-crumb-tabs';
import { HeaderDateFiltersComponent } from '../../../shared/ui/page-header/variants/header-date-filters';
import { HeaderNavResetComponent } from '../../../shared/ui/page-header/variants/header-nav-reset';
import { HeaderProfileTabsComponent } from '../../../shared/ui/page-header/variants/header-profile-tabs';
import { HeaderSectionComponent } from '../../../shared/ui/page-header/variants/header-section';
import { HeaderTabsChoicesComponent } from '../../../shared/ui/page-header/variants/header-tabs-choices';
import { HeaderTabsNavComponent } from '../../../shared/ui/page-header/variants/header-tabs-nav';
import { HeaderTabsRefineComponent } from '../../../shared/ui/page-header/variants/header-tabs-refine';
import { HeaderTabsSearchComponent } from '../../../shared/ui/page-header/variants/header-tabs-search';

interface HeaderCase {
  id: string;
  title: string;
  description: string;
  snippet: string;
}

const CASES: readonly HeaderCase[] = [
  {
    id: 'tabs-nav',
    title: 'แท็บนำทาง',
    description: 'ชื่อหน้า ปุ่มตั้งค่า และแท็บสลับหมวด',
    snippet: `<app-header-tabs-nav title="การแจ้งเตือน" [tabs]="tabs" [(tab)]="tab" [actions]="[settings]" (action)="run($event)" />`,
  },
  {
    id: 'section',
    title: 'ส่วนหัวพร้อมแถบนำทาง',
    description: 'ป้ายกำกับ ชื่อ ปุ่มจัดการ จำนวนรวม และแท็บ',
    snippet: `<app-header-section eyebrow="พื้นที่ของฉัน" title="เอกสาร" countLabel="85 เอกสาร" [tabs]="tabs" [(tab)]="tab" [actions]="actions" />`,
  },
  {
    id: 'tabs-search',
    title: 'แท็บ ค้นหา และตัวกรอง',
    description: 'แท็บมีจำนวน ช่องค้นหา และปุ่มตัวกรองฝั่งขวา',
    snippet: `<app-header-tabs-search [tabs]="tabs" [(tab)]="tab" [(search)]="query" [actions]="[filter]" (searched)="load($event)" />`,
  },
  {
    id: 'tabs-choices',
    title: 'ตัวกรองและชิปตัวเลือก',
    description: 'แท็บสถานะ ปุ่มตัวกรอง ปุ่มล้าง และชิปเลือกมุมมอง',
    snippet: `<app-header-tabs-choices title="งานของฉัน" [tabs]="tabs" [(tab)]="tab" [choices]="views" [(choice)]="view" [actions]="[filter]" />`,
  },
  {
    id: 'profile-tabs',
    title: 'โปรไฟล์ แท็บ และปุ่มลัด',
    description: 'อวาตาร์และชื่อ แท็บตามบริบท เมนูและปุ่มด่วนฝั่งขวา',
    snippet: `<app-header-profile-tabs name="ดวงใจ ศรีสุข" subtitle="ผู้ประสานงาน" [tabs]="tabs" [(tab)]="tab" [actions]="actions" />`,
  },
  {
    id: 'tabs-refine',
    title: 'แท็บ ค้นหา และปรับมุมมอง',
    description: 'แท็บมีจำนวน ช่องค้นหา ชิปตัวกรองสำเร็จรูป ปุ่มตัวกรองและคอลัมน์',
    snippet: `<app-header-tabs-refine [tabs]="tabs" [(tab)]="tab" [(search)]="query" [choices]="presets" [(choice)]="preset" [actions]="[filter, columns]" />`,
  },
  {
    id: 'crumb-collab',
    title: 'เส้นทาง ผู้ร่วมงาน และปุ่มจัดการ',
    description: 'เส้นทางหน้า กองอวาตาร์ ปุ่มแชร์ แล้วชื่อ คำอธิบาย และปุ่มของหน้า',
    snippet: `<app-header-crumb-collab [crumbs]="crumbs" [people]="people" [topActions]="[share, message]" title="ตัวชี้วัดธุรกิจ" description="..." [actions]="actions" />`,
  },
  {
    id: 'crumb-status',
    title: 'เส้นทางและสวิตช์สถานะ',
    description: 'เส้นทางลำดับชั้นของงาน สวิตช์ฉบับร่าง/เผยแพร่ และปุ่มตรวจ/รัน',
    snippet: `<app-header-crumb-status [crumbs]="crumbs" [(active)]="live" activeLabel="เผยแพร่แล้ว" inactiveLabel="ฉบับร่าง" [actions]="actions" />`,
  },
  {
    id: 'crumb-filter',
    title: 'เส้นทางพร้อมตัวกรองและปุ่มสร้าง',
    description: 'เส้นทางหน้า ปุ่มกรองข้างเส้นทาง ปุ่มสร้างแบบแยกและเมนูตัวเลือกด้านขวา',
    snippet: `<app-header-crumb-filter [crumbs]="crumbs" [filters]="[filter]" [actions]="[create, settings]" (action)="run($event)" />`,
  },
  {
    id: 'crumb-actions',
    title: 'เส้นทางและปุ่มลัด',
    description: 'เส้นทางพร้อมปุ่มเอกสาร/ข้อเสนอแนะ แล้วชื่อหน้าและปุ่มของหัวข้อ',
    snippet: `<app-header-crumb-actions [crumbs]="crumbs" [actions]="links" title="..." [titleActions]="[history]" />`,
  },
  {
    id: 'crumb-tabs',
    title: 'ชื่อ เส้นทาง และแท็บ',
    description: 'ชื่อหน้าเด่นด้านบน เส้นทางใต้ชื่อ และแท็บแบ่งส่วนเนื้อหา',
    snippet: `<app-header-crumb-tabs title="ภาพรวมโครงการ" [crumbs]="crumbs" [tabs]="tabs" [(tab)]="tab" />`,
  },
  {
    id: 'date-filters',
    title: 'ตัวกรองวันที่และปุ่มสร้างรายงาน',
    description: 'ชื่อหน้าและปุ่มส่งออก วันที่เริ่ม/สิ้นสุด ช่วงเวลาสำเร็จรูป และปุ่มสร้าง',
    snippet: `<app-header-date-filters title="การเข้างานพนักงาน" [(range)]="range" [(preset)]="preset" [actions]="[exportPdf]" (generate)="build($event)" />`,
  },
  {
    id: 'nav-reset',
    title: 'ลูกศรนำทาง ตัวกรอง และล้างค่า',
    description: 'ลูกศรก่อนหน้า/ถัดไปเหนือชื่อ ปุ่มดาวน์โหลด ช่องกรอก ตัวกรองแบบเลือก วันที่ และปุ่มล้าง',
    snippet: `<app-header-nav-reset title="กิจกรรมการขาย" [filters]="filters" [(values)]="values" textPlaceholder="อีเมล" [showDate]="true" (prev)="go(-1)" (next)="go(1)" />`,
  },
];

const TABS_BASIC: readonly HeaderTab[] = [
  { id: 'overview', label: 'ภาพรวม' },
  { id: 'shared', label: 'แชร์แล้ว' },
  { id: 'comments', label: 'ความเห็น' },
];

const TABS_FILES: readonly HeaderTab[] = [
  { id: 'all', label: 'ไฟล์ทั้งหมด' },
  { id: 'starred', label: 'ติดดาว' },
  { id: 'recent', label: 'แก้ไขล่าสุด' },
];

const TABS_COUNT: readonly HeaderTab[] = [
  { id: 'new', label: 'ใหม่', count: 156 },
  { id: 'verify', label: 'รอตรวจสอบ', count: 23 },
  { id: 'approve', label: 'รออนุมัติ', count: 18 },
  { id: 'done', label: 'ดำเนินการแล้ว' },
  { id: 'locked', label: 'ปิดรับ', disabled: true, count: 0 },
];

const TABS_STATUS: readonly HeaderTab[] = [
  { id: 'all', label: 'ทั้งหมด', count: 48 },
  { id: 'open', label: 'เปิดอยู่', count: 21 },
  { id: 'review', label: 'รอตรวจ', count: 9 },
  { id: 'closed', label: 'ปิดแล้ว', count: 18 },
];

const TABS_CONTEXT: readonly HeaderTab[] = [
  { id: 'messages', label: 'ข้อความ' },
  { id: 'files', label: 'แฟ้มโครงการ' },
];

const TABS_SECTION: readonly HeaderTab[] = [
  { id: 'tasks', label: 'งาน' },
  { id: 'team', label: 'ทีม' },
  { id: 'report', label: 'รายงาน' },
];

const REFINE_CHOICES: readonly HeaderSelectOption[] = [
  { id: 'review', text: 'ตรวจวันนี้' },
  { id: 'expired', text: 'เลยกำหนด' },
  { id: 'upcoming', text: 'ใกล้ถึง' },
  { id: 'unassigned', text: 'ยังไม่มอบหมาย' },
];

const VIEW_CHOICES: readonly HeaderSelectOption[] = [
  { id: 'mine', text: 'ของฉัน' },
  { id: 'team', text: 'ของทีม' },
  { id: 'urgent', text: 'ด่วน' },
];

const FILTER_BTN: HeaderAction = { id: 'filter', label: 'ตัวกรอง', icon: 'e-icons e-filter' };
const FILTER_ICON: HeaderAction = { id: 'filter', icon: 'e-icons e-filter', ariaLabel: 'ตัวกรอง' };
const SETTINGS: HeaderAction = { id: 'settings', icon: 'e-icons e-settings', ariaLabel: 'ตั้งค่า' };
const COLUMNS: HeaderAction = {
  id: 'columns',
  label: 'คอลัมน์',
  kind: 'menu',
  items: [
    { id: 'name', text: 'ชื่อ' },
    { id: 'owner', text: 'ผู้รับผิดชอบ' },
    { id: 'due', text: 'กำหนดส่ง' },
  ],
};

const CRUMBS_REPORT: readonly BreadcrumbItem[] = [{ label: 'รายงาน', route: '/showcase/headers' }, { label: 'ตัวชี้วัดธุรกิจ' }];
const CRUMBS_FLOW: readonly BreadcrumbItem[] = [{ label: 'เวิร์กโฟลว์', route: '/showcase/headers' }, { label: 'เมื่อสร้างพนักงานใหม่' }];
const CRUMBS_PORTAL: readonly BreadcrumbItem[] = [{ label: 'พอร์ทัลการเรียน', route: '/showcase/headers' }, { label: 'ภาคเรียนปัจจุบัน' }];
const CRUMBS_HUB: readonly BreadcrumbItem[] = [
  { label: 'ศูนย์วิเคราะห์', route: '/showcase/headers' },
  { label: 'เมตริก', route: '/showcase/headers' },
  { label: 'ตัวติดตามประสิทธิภาพ' },
];
const CRUMBS_PROJECT: readonly BreadcrumbItem[] = [{ label: 'โครงการ', route: '/showcase/headers' }, { label: 'ภาพรวมโครงการ' }];

const PEOPLE: readonly HeaderPerson[] = [
  { id: 'p1', name: 'ดวงใจ ศรีสุข' },
  { id: 'p2', name: 'ธนา วงศ์ดี' },
  { id: 'p3', name: 'มาลา ใจงาม' },
  { id: 'p4', name: 'สมชาย ทองคำ' },
  { id: 'p5', name: 'อรทัย สุขเกษม' },
];

const NAV_FILTERS: readonly HeaderFilter[] = [
  {
    key: 'period',
    placeholder: 'รอบเวลา',
    options: [
      { id: 'week', text: 'รายสัปดาห์' },
      { id: 'month', text: 'รายเดือน' },
      { id: 'quarter', text: 'รายไตรมาส' },
    ],
  },
  {
    key: 'product',
    placeholder: 'สินค้า',
    options: [
      { id: 'a', text: 'ชุดอุปกรณ์สำนักงาน' },
      { id: 'b', text: 'ซอฟต์แวร์' },
      { id: 'c', text: 'บริการติดตั้ง' },
    ],
  },
  {
    key: 'region',
    placeholder: 'ภูมิภาค',
    options: [
      { id: 'n', text: 'เหนือ' },
      { id: 'c', text: 'กลาง' },
      { id: 's', text: 'ใต้' },
    ],
  },
];

@Component({
  selector: 'app-showcase-headers-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    HeaderTabsNavComponent,
    HeaderSectionComponent,
    HeaderTabsSearchComponent,
    HeaderTabsChoicesComponent,
    HeaderProfileTabsComponent,
    HeaderTabsRefineComponent,
    HeaderCrumbCollabComponent,
    HeaderCrumbStatusComponent,
    HeaderCrumbFilterComponent,
    HeaderCrumbActionsComponent,
    HeaderCrumbTabsComponent,
    HeaderDateFiltersComponent,
    HeaderNavResetComponent,
  ],
  template: `
    <div class="ui-stack hd-gallery">
      <p class="ui-lead">
        ส่วนหัวหน้า 13 แบบจาก <code>shared/ui/page-header</code> ใช้ซ้ำได้ทันที ส่งข้อมูลเข้าทาง input และรับการเปลี่ยนแปลงทาง output
      </p>
      @for (c of cases; track c.id) {
        <section class="hd-case" [attr.aria-labelledby]="'hd-' + c.id">
          <div class="hd-meta">
            <h3 class="hd-title" [id]="'hd-' + c.id">{{ c.title }}</h3>
            <p class="ui-header-sub">{{ c.description }}</p>
          </div>

          @switch (c.id) {
            @case ('tabs-nav') {
              <app-header-tabs-nav
                title="การแจ้งเตือน"
                [tabs]="tabsBasic"
                [tab]="pick('tabs-nav')"
                [actions]="[settings]"
                (tabChange)="setPick('tabs-nav', $event)"
                (action)="onAction(c.id, $event)"
              />
            }
            @case ('section') {
              <app-header-section
                eyebrow="พื้นที่ของฉัน"
                title="เอกสาร"
                countLabel="85 เอกสาร"
                [tabs]="tabsFiles"
                [tab]="pick('section')"
                [actions]="sectionActions"
                (tabChange)="setPick('section', $event)"
                (action)="onAction(c.id, $event)"
              />
            }
            @case ('tabs-search') {
              <app-header-tabs-search
                [tabs]="tabsCount"
                [tab]="pick('tabs-search')"
                [search]="pick('tabs-search-q')"
                [actions]="[filterIcon]"
                (tabChange)="setPick('tabs-search', $event)"
                (searchChange)="setPick('tabs-search-q', $event)"
                (searched)="log(c.id, 'ค้นหา › ' + $event)"
                (action)="onAction(c.id, $event)"
              />
            }
            @case ('tabs-choices') {
              <app-header-tabs-choices
                title="งานของฉัน"
                [tabs]="tabsStatus"
                [tab]="pick('tabs-choices')"
                [choices]="viewChoices"
                [choice]="pick('tabs-choices-c')"
                [actions]="[filterBtn]"
                resetLabel="ล้าง"
                (tabChange)="setPick('tabs-choices', $event)"
                (choiceChange)="setPick('tabs-choices-c', $event)"
                (action)="onAction(c.id, $event)"
                (filtersReset)="log(c.id, 'ล้างตัวกรอง')"
              />
            }
            @case ('profile-tabs') {
              <app-header-profile-tabs
                name="ดวงใจ ศรีสุข"
                subtitle="ผู้ประสานงานโครงการ"
                [tabs]="tabsContext"
                [tab]="pick('profile-tabs')"
                [actions]="profileActions"
                (tabChange)="setPick('profile-tabs', $event)"
                (action)="onAction(c.id, $event)"
              />
            }
            @case ('tabs-refine') {
              <app-header-tabs-refine
                [tabs]="tabsCount"
                [tab]="pick('tabs-refine')"
                [search]="pick('tabs-refine-q')"
                [choices]="refineChoices"
                [choice]="pick('tabs-refine-c')"
                [actions]="refineActions"
                (tabChange)="setPick('tabs-refine', $event)"
                (searchChange)="setPick('tabs-refine-q', $event)"
                (choiceChange)="setPick('tabs-refine-c', $event)"
                (searched)="log(c.id, 'ค้นหา › ' + $event)"
                (action)="onAction(c.id, $event)"
                (filtersReset)="log(c.id, 'ล้างตัวกรอง')"
              />
            }
            @case ('crumb-collab') {
              <app-header-crumb-collab
                title="ตัวชี้วัดธุรกิจ"
                description="ภาพรวมท่อขาย กลุ่มลูกค้า การสมัครสินค้า และอื่น ๆ"
                [crumbs]="crumbsReport"
                [people]="people"
                [topActions]="collabTop"
                [actions]="collabActions"
                (action)="onAction(c.id, $event)"
              />
            }
            @case ('crumb-status') {
              <app-header-crumb-status
                [crumbs]="crumbsFlow"
                [active]="live()"
                [actions]="statusActions"
                (activeChange)="live.set($event); log(c.id, 'สถานะ › ' + ($event ? 'เผยแพร่แล้ว' : 'ฉบับร่าง'))"
                (action)="onAction(c.id, $event)"
              />
            }
            @case ('crumb-filter') {
              <app-header-crumb-filter
                [crumbs]="crumbsPortal"
                [filters]="[filterIcon]"
                [actions]="portalActions"
                (action)="onAction(c.id, $event)"
              />
            }
            @case ('crumb-actions') {
              <app-header-crumb-actions
                title="ตัวติดตามประสิทธิภาพ: การมีส่วนร่วมของผู้ใช้"
                [crumbs]="crumbsHub"
                [actions]="hubLinks"
                [titleActions]="[history]"
                (action)="onAction(c.id, $event)"
              />
            }
            @case ('crumb-tabs') {
              <app-header-crumb-tabs
                title="ภาพรวมโครงการ"
                [crumbs]="crumbsProject"
                [tabs]="tabsSection"
                [tab]="pick('crumb-tabs')"
                (tabChange)="setPick('crumb-tabs', $event)"
              />
            }
            @case ('date-filters') {
              <app-header-date-filters
                title="การเข้างานพนักงาน"
                [actions]="[exportPdf]"
                [range]="range()"
                [preset]="preset()"
                (rangeChange)="range.set($event)"
                (presetChange)="preset.set($event)"
                (action)="onAction(c.id, $event)"
                (generate)="log(c.id, 'สร้างรายงาน › ' + fmtRange($event))"
              />
            }
            @case ('nav-reset') {
              <app-header-nav-reset
                title="กิจกรรมการขาย"
                textPlaceholder="อีเมลผู้ติดต่อ"
                [showDate]="true"
                [actions]="[download]"
                [filters]="navFilters"
                [values]="navValues()"
                [text]="navText()"
                [date]="navDate()"
                (valuesChange)="navValues.set($event); log(c.id, 'ตัวกรอง › ' + fmtValues($event))"
                (textChange)="navText.set($event)"
                (dateChange)="navDate.set($event)"
                (prev)="log(c.id, 'ก่อนหน้า')"
                (next)="log(c.id, 'ถัดไป')"
                (action)="onAction(c.id, $event)"
                (filtersReset)="log(c.id, 'ล้างตัวกรอง')"
              />
            }
          }

          <p class="hd-last" aria-live="polite">
            <span class="ui-eyebrow">เหตุการณ์ล่าสุด</span>
            {{ events()[c.id] || 'ยังไม่มี' }}
          </p>
          <details class="hd-code">
            <summary>วิธีใช้</summary>
            <pre><code>{{ c.snippet }}</code></pre>
          </details>
        </section>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .hd-gallery { --ui-gap: var(--space-5); }
    .hd-case { display: grid; gap: var(--space-2); min-width: 0; }
    .hd-meta { display: grid; gap: var(--space-0-5); }
    .hd-title { margin: 0; font-size: var(--text-lg); }
    .hd-last { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .hd-code summary { cursor: pointer; color: var(--muted); font-size: var(--text-sm); }
    .hd-code pre {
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
export class ShowcaseHeadersScreen {
  protected readonly cases = CASES;

  protected readonly tabsBasic = TABS_BASIC;
  protected readonly tabsFiles = TABS_FILES;
  protected readonly tabsCount = TABS_COUNT;
  protected readonly tabsStatus = TABS_STATUS;
  protected readonly tabsContext = TABS_CONTEXT;
  protected readonly tabsSection = TABS_SECTION;
  protected readonly refineChoices = REFINE_CHOICES;
  protected readonly viewChoices = VIEW_CHOICES;
  protected readonly crumbsReport = CRUMBS_REPORT;
  protected readonly crumbsFlow = CRUMBS_FLOW;
  protected readonly crumbsPortal = CRUMBS_PORTAL;
  protected readonly crumbsHub = CRUMBS_HUB;
  protected readonly crumbsProject = CRUMBS_PROJECT;
  protected readonly people = PEOPLE;
  protected readonly navFilters = NAV_FILTERS;

  protected readonly settings = SETTINGS;
  protected readonly filterIcon = FILTER_ICON;
  protected readonly filterBtn = FILTER_BTN;
  protected readonly history: HeaderAction = { id: 'history', label: 'ประวัติรายงาน', icon: 'e-icons e-clock', variant: 'outline' };
  protected readonly exportPdf: HeaderAction = { id: 'export', label: 'ส่งออก PDF', icon: 'e-icons e-export-pdf', variant: 'outline' };
  protected readonly download: HeaderAction = { id: 'download', icon: 'e-icons e-download', ariaLabel: 'ดาวน์โหลด' };

  protected readonly sectionActions: readonly HeaderAction[] = [
    { id: 'new-folder', label: 'โฟลเดอร์ใหม่', icon: 'e-icons e-folder-open', variant: 'outline' },
    { id: 'upload', label: 'อัปโหลด', icon: 'e-icons e-upload-1', variant: 'primary' },
  ];
  protected readonly profileActions: readonly HeaderAction[] = [
    {
      id: 'meeting',
      label: 'ประชุม',
      kind: 'menu',
      items: [
        { id: 'start', text: 'เริ่มประชุมทันที' },
        { id: 'schedule', text: 'นัดประชุม' },
      ],
    },
    { id: 'share', icon: 'e-icons e-export', ariaLabel: 'แชร์' },
    { id: 'layout', icon: 'e-icons e-grid-view', ariaLabel: 'เปลี่ยนเลย์เอาต์' },
  ];
  protected readonly refineActions: readonly HeaderAction[] = [FILTER_ICON, COLUMNS];
  protected readonly collabTop: readonly HeaderAction[] = [
    { id: 'share', icon: 'e-icons e-export', ariaLabel: 'แชร์' },
    { id: 'message', icon: 'e-icons e-comment-show', ariaLabel: 'ข้อความ' },
    { id: 'more', icon: 'e-icons e-more-horizontal-1', ariaLabel: 'เพิ่มเติม' },
  ];
  protected readonly collabActions: readonly HeaderAction[] = [
    { id: 'refresh', label: 'รีเฟรชข้อมูล', icon: 'e-icons e-refresh', variant: 'outline' },
    { id: 'add', label: 'เพิ่มรายงาน', icon: 'e-icons e-plus', variant: 'primary' },
  ];
  protected readonly statusActions: readonly HeaderAction[] = [
    { id: 'executions', label: 'ดูการรันทั้งหมด', variant: 'outline' },
    { id: 'run', label: 'รัน', icon: 'e-icons e-play', variant: 'primary' },
    { id: 'more', icon: 'e-icons e-more-horizontal-1', ariaLabel: 'เพิ่มเติม' },
  ];
  protected readonly portalActions: readonly HeaderAction[] = [
    {
      id: 'new-course',
      label: 'หลักสูตรใหม่',
      kind: 'split',
      variant: 'primary',
      items: [
        { id: 'import', text: 'นำเข้าหลักสูตร' },
        { id: 'template', text: 'จากแม่แบบ' },
      ],
    },
    {
      id: 'view',
      kind: 'menu',
      icon: 'e-icons e-grid-view',
      items: [
        { id: 'list', text: 'มุมมองรายการ' },
        { id: 'cards', text: 'มุมมองการ์ด' },
      ],
    },
    SETTINGS,
  ];
  protected readonly hubLinks: readonly HeaderAction[] = [
    { id: 'api-docs', label: 'เอกสาร API', icon: 'e-icons e-description', variant: 'flat' },
    { id: 'feedback', label: 'ข้อเสนอแนะ', icon: 'e-icons e-comment-show', variant: 'flat' },
    {
      id: 'help',
      label: 'ช่วยเหลือ',
      kind: 'menu',
      variant: 'flat',
      items: [
        { id: 'guide', text: 'คู่มือเริ่มต้น' },
        { id: 'contact', text: 'ติดต่อทีมงาน' },
      ],
    },
  ];

  protected readonly events = signal<Record<string, string>>({});
  protected readonly picks = signal<Record<string, string>>({
    'tabs-nav': 'overview',
    section: 'all',
    'tabs-search': 'verify',
    'tabs-choices': 'all',
    'profile-tabs': 'messages',
    'tabs-refine': 'verify',
    'crumb-tabs': 'tasks',
  });
  protected readonly live = signal(false);
  protected readonly range = signal<HeaderDateRange>(resolveRangePreset('last7') ?? { start: null, end: null });
  protected readonly preset = signal('last7');
  protected readonly navValues = signal<HeaderFilterValues>({});
  protected readonly navText = signal('');
  protected readonly navDate = signal<Date | null>(null);

  protected pick(key: string): string {
    return this.picks()[key] ?? '';
  }

  protected setPick(key: string, value: string): void {
    this.picks.update((current) => ({ ...current, [key]: value }));
    if (!key.endsWith('-q')) this.log(key.replace(/-c$/, ''), `เลือก › ${value || 'ไม่เลือก'}`);
  }

  protected onAction(caseId: string, event: HeaderActionEvent): void {
    this.log(caseId, `ปุ่ม › ${event.id}${event.itemId ? ` › ${event.itemId}` : ''}`);
  }

  protected log(caseId: string, text: string): void {
    this.events.update((current) => ({ ...current, [caseId]: text }));
  }

  protected fmtRange(range: HeaderDateRange): string {
    const fmt = (date: Date | null) => (date ? date.toLocaleDateString('th-TH') : '-');
    return `${fmt(range.start)} ถึง ${fmt(range.end)}`;
  }

  protected fmtValues(values: HeaderFilterValues): string {
    const parts = Object.entries(values)
      .filter(([, value]) => value)
      .map(([key, value]) => `${key}=${value}`);
    return parts.length ? parts.join(', ') : 'ว่าง';
  }
}
