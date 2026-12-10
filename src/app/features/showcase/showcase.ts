import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TabScrollerDirective } from '../../shared/motion/tab-scroller.directive';
import { AnimatedNumberComponent } from '../../shared/motion/animated-number';
import { LivePulseComponent } from '../../shared/motion/live-pulse';
import { SfChartComponent, SfChartSeriesConfig } from '../../shared/sf/sf-chart/sf-chart';
import { SfCheckboxComponent } from '../../shared/sf/sf-checkbox/sf-checkbox';
import { SfDatepickerComponent } from '../../shared/sf/sf-datepicker/sf-datepicker';
import { SfDropdownComponent } from '../../shared/sf/sf-dropdown/sf-dropdown';
import { SfMessageComponent } from '../../shared/sf/sf-message/sf-message';
import { SfMultiSelectComponent } from '../../shared/sf/sf-multiselect/sf-multiselect';
import { SfNumberComponent } from '../../shared/sf/sf-number/sf-number';
import { SfTextboxComponent } from '../../shared/sf/sf-textbox/sf-textbox';
import { SfTooltipComponent } from '../../shared/sf/sf-tooltip/sf-tooltip';
import { BadgeTone } from '../../shared/ui/badge';
import { DateThaiPipe, DateTimePipe } from '../../shared/ui/date-format';
import { FilterChipsComponent } from '../../shared/ui/filter-chips/filter-chips';
import { FlashMessagesComponent } from '../../shared/ui/flash-messages/flash-messages';
import { FormFieldComponent } from '../../shared/ui/form-field/form-field';
import { LoadingSkeletonComponent } from '../../shared/ui/loading-skeleton/loading-skeleton';
import { PageHeadComponent } from '../../shared/ui/page-head/page-head';
import { PageWorkspaceComponent } from '../../shared/ui/page-workspace/page-workspace';
import { SectionCardComponent } from '../../shared/ui/section-card/section-card';
import { StatusBadgeComponent } from '../../shared/ui/status-badge/status-badge';
import { AsideNavItem, WorkspaceAsidebarComponent } from '../../shared/ui/workspace-asidebar/workspace-asidebar';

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
    WorkspaceAsidebarComponent,
    TabScrollerDirective,
    DateThaiPipe,
    DateTimePipe,
    NgClass,
  ],
  template: `
    <app-page-workspace asideMode="none">
      <div head>
        <app-page-head title="ชุดคอมโพเนนต์" description="ครัวตรวจธีมสว่างและมืด" breadcrumb="พื้นที่ทำงาน" />
      </div>
      <div main class="kit">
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
            <button type="button" class="e-btn e-success">สำเร็จ</button>
            <button type="button" class="e-btn e-info">ข้อมูล</button>
            <button type="button" class="e-btn e-warning">เตือน</button>
            <button type="button" class="e-btn e-btn-violet">ม่วง</button>
            <button type="button" class="e-btn e-btn-teal">เขียวอมฟ้า</button>
            <button type="button" class="e-btn e-outline e-success">เส้นขอบสำเร็จ</button>
            <button type="button" class="e-btn e-outline e-warning">เส้นขอบเตือน</button>
            <button type="button" class="e-btn e-outline e-btn-violet">เส้นขอบม่วง</button>
            <app-sf-tooltip content="คำอธิบายสั้น ๆ ของปุ่มนี้" position="TopCenter">
              <button type="button" class="e-btn e-outline e-info">ชี้เพื่อดูคำใบ้</button>
            </app-sf-tooltip>
          </div>
        </app-section-card>

        <app-section-card title="ชิปกรอง" [delay]="45" [refreshKey]="chip()">
          <app-filter-chips [options]="chipOptions" [value]="chip()" (valueChange)="chip.set($event)" />
        </app-section-card>

        <app-section-card title="ฟอร์ม" variant="nested" [delay]="90">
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

        <app-section-card title="ข้อความในหน้า" [delay]="110" glowTone="ai">
          <div class="stack">
            <app-sf-message content="บันทึกแบบร่างแล้ว" severity="Success" />
            <app-sf-message content="ตรวจข้อมูลก่อนส่งต่อ" severity="Warning" variant="Outlined" [compact]="true" />
            <app-sf-message [content]="messageText()" severity="Info" [dismissible]="true" (closed)="messageText.set('ปิดข้อความแล้ว — กดรีเฟรชหน้าเพื่อดูอีกครั้ง')" />
            <app-flash-messages message="ข้อความแฟลชของเชลล์ ใช้คู่กับข้อความ Syncfusion ได้" tone="info" />
            <app-loading-skeleton variant="card" [count]="2" />
          </div>
        </app-section-card>

        <app-section-card title="กราฟหลายชุด" subtitle="พื้นที่และเส้น" [delay]="120">
          <app-sf-chart [series]="areaSeries" height="240px" motion="none" />
        </app-section-card>

        <app-section-card title="แท็บขีดเส้น" subtitle="เลื่อนในแนวนอนเมื่อจอแคบ" [delay]="140" [refreshKey]="hubTab()">
          <div class="hub-underline-tabs" appTabScroller role="tablist" aria-label="ตัวอย่างแท็บ">
            @for (tab of hubTabs; track tab.id) {
              <button
                type="button"
                class="hub-underline-tab"
                role="tab"
                [class.is-active]="hubTab() === tab.id"
                [attr.aria-selected]="hubTab() === tab.id"
                (click)="hubTab.set(tab.id)"
              >
                <span class="e-icons" [ngClass]="tab.icon" aria-hidden="true"></span>
                {{ tab.label }}
              </button>
            }
          </div>
          <p class="tab-stage-in">กำลังดูหมวด {{ hubLabel() }}</p>
        </app-section-card>

        <app-section-card title="พื้นที่ทำงานแบบแถบซ้าย" [delay]="160">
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
      </div>
    </app-page-workspace>
  `,
  styles: `
    .kit { display: grid; gap: 14px; }
    .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .stack { display: grid; gap: 10px; }
    .form-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
    .check-row { display: flex; align-items: center; min-height: 40px; }
    @media (max-width: 800px) { .form-grid { grid-template-columns: 1fr; } }
  `,
})
export class ShowcasePage {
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
  protected readonly hubTabs = [
    { id: 'overview', label: 'ภาพรวม', icon: 'e-home' },
    { id: 'forms', label: 'ฟอร์ม', icon: 'e-edit' },
    { id: 'lists', label: 'รายการ', icon: 'e-table' },
    { id: 'reports', label: 'รายงาน', icon: 'e-chart' },
    { id: 'people', label: 'บุคคล', icon: 'e-people' },
  ];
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

  protected hubLabel(): string {
    return this.hubTabs.find((tab) => tab.id === this.hubTab())?.label ?? '';
  }

  protected hubNavLabel(): string {
    return this.hubNav.find((item) => item.id === this.hubNavId())?.label ?? '';
  }
}
