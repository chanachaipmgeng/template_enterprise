import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type SpeedDialItemEventArgs } from '@syncfusion/ej2-angular-buttons';
import { type MenuEventArgs } from '@syncfusion/ej2-navigations';
import { SfAccordionComponent, type SfAccordionItem } from '../../../shared/sf/sf-accordion/sf-accordion';
import { SfAppBarComponent } from '../../../shared/sf/sf-app-bar/sf-app-bar';
import { SfBreadcrumbComponent, type SfBreadcrumbItem } from '../../../shared/sf/sf-breadcrumb/sf-breadcrumb';
import { SfCarouselComponent, type SfCarouselSlide } from '../../../shared/sf/sf-carousel/sf-carousel';
import { SfMenuBarComponent, type SfMenuItem } from '../../../shared/sf/sf-menu-bar/sf-menu-bar';
import { SfSidebarComponent } from '../../../shared/sf/sf-sidebar/sf-sidebar';
import { SfSpeedDialComponent, type SfSpeedDialItem } from '../../../shared/sf/sf-speed-dial/sf-speed-dial';
import { SfTabsComponent, type SfTabItem } from '../../../shared/sf/sf-tabs/sf-tabs';
import { SfTreeViewComponent, type SfTreeNode } from '../../../shared/sf/sf-tree-view/sf-tree-view';
import { SectionCardComponent } from '../../../shared/ui/section-card/section-card';

const MENU: SfMenuItem[] = [
  {
    id: 'file',
    text: 'ไฟล์',
    items: [
      { id: 'new-note', text: 'บันทึกใหม่', iconCss: 'e-icons e-plus' },
      { id: 'open-doc', text: 'เปิดแฟ้ม', iconCss: 'e-icons e-folder-open' },
    ],
  },
  {
    id: 'edit',
    text: 'แก้ไข',
    items: [
      { id: 'rename', text: 'เปลี่ยนชื่อ', iconCss: 'e-icons e-edit' },
      { id: 'copy', text: 'คัดลอก', iconCss: 'e-icons e-copy' },
    ],
  },
  { id: 'view', text: 'มุมมอง', iconCss: 'e-icons e-grid-view' },
];

const CRUMBS: SfBreadcrumbItem[] = [
  { id: 'lib', text: 'คลังเอกสาร', iconCss: 'e-icons e-home' },
  { id: 'ops', text: 'ปฏิบัติการ' },
  { id: 'here', text: 'รายงานสัปดาห์' },
];

const TREE: SfTreeNode[] = [
  {
    id: 'reports',
    text: 'รายงาน',
    iconCss: 'e-icons e-folder-open',
    expanded: true,
    children: [
      { id: 'week', text: 'รายงานสัปดาห์', iconCss: 'e-icons e-chart' },
      { id: 'archive', text: 'เดือนก่อน', iconCss: 'e-icons e-file' },
    ],
  },
  {
    id: 'notes',
    text: 'บันทึก',
    iconCss: 'e-icons e-folder-open',
    expanded: true,
    children: [
      { id: 'meet', text: 'ประชุมเช้า', iconCss: 'e-icons e-people' },
      { id: 'audit', text: 'ตรวจเอกสาร', iconCss: 'e-icons e-description' },
    ],
  },
];

const NODE_LABELS: Record<string, string> = {
  reports: 'รายงาน',
  week: 'รายงานสัปดาห์',
  archive: 'เดือนก่อน',
  notes: 'บันทึก',
  meet: 'ประชุมเช้า',
  audit: 'ตรวจเอกสาร',
};

const OPEN_DOCS: SfTabItem[] = [
  {
    id: 'week',
    text: 'รายงานสัปดาห์',
    iconCss: 'e-icons e-chart',
    content: 'สรุปภาระ 7–11 ธ.ค. งานค้าง 17 รายการ ปิดแล้ว 40 และ SLA ตรงเวลา 86% ตัวเลขนี้เป็นชุดตัวอย่างในมินิแอป',
  },
  {
    id: 'meet',
    text: 'ประชุมเช้า',
    iconCss: 'e-icons e-people',
    content: 'นัด 09:00 คุยคิวตรวจกับกันต์ เปิดรายงานสัปดาห์ค้างไว้คู่กัน และยังไม่ส่งต่อบันทึกนี้',
  },
  {
    id: 'audit',
    text: 'ตรวจเอกสาร',
    iconCss: 'e-icons e-description',
    content: 'อรตรวจถ้อยคำร่างขอบเขตอยู่ เหลือสองจุดที่ต้องแก้ก่อนปิดแฟ้มในแท็บนี้',
  },
];

const SLIDES: SfCarouselSlide[] = [
  { text: 'รายงานสัปดาห์ · SLA 86%' },
  { text: 'ประชุมเช้า · 09:00' },
  { text: 'ตรวจเอกสาร · เหลือสองจุด' },
];

const DETAILS: SfAccordionItem[] = [
  {
    id: 'owner',
    header: 'ผู้รับผิดชอบ',
    content: 'มาลาดูรายงานสัปดาห์ กันต์ประสานนัดเช้า อรตรวจเอกสาร',
    iconCss: 'e-icons e-people',
    expanded: true,
  },
  {
    id: 'status',
    header: 'สถานะแฟ้ม',
    content: 'รายงานรอสรุปตัวเลข ประชุมบันทึกแล้ว ตรวจเอกสารยังเปิดอยู่',
    iconCss: 'e-icons e-circle-check',
  },
  {
    id: 'hint',
    header: 'หมายเหตุ',
    content: 'แถบนี้เป็นมินิแอปในคอลัมน์หลัก ไม่ได้แทนเมนูเดโมด้านนอก',
    iconCss: 'e-icons e-comment-show',
  },
];

const DIAL: readonly SfSpeedDialItem[] = [
  { id: 'note', text: 'บันทึกใหม่', iconCss: 'e-icons e-plus', title: 'บันทึกใหม่' },
  { id: 'share', text: 'แชร์ในทีม', iconCss: 'e-icons e-people', title: 'แชร์ในทีม' },
  { id: 'export', text: 'ส่งออก', iconCss: 'e-icons e-export', title: 'ส่งออก' },
];

@Component({
  selector: 'app-showcase-workspace-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SectionCardComponent,
    SfAppBarComponent,
    SfMenuBarComponent,
    SfBreadcrumbComponent,
    SfSidebarComponent,
    SfTreeViewComponent,
    SfTabsComponent,
    SfCarouselComponent,
    SfAccordionComponent,
    SfSpeedDialComponent,
  ],
  template: `
    <app-section-card title="คลังเอกสารทีม" subtitle="มินิแอปในคอลัมน์หลัก ต้นไม้เปิดเอกสารที่ค้างไว้">
      <div class="chrome">
        <app-sf-app-bar mode="Dense" colorMode="Inherit" [isSticky]="false" motion="none">
          <span leading class="mark">คล</span>
          <strong>คลังเอกสาร</strong>
          <button trailing type="button" class="e-btn e-flat e-small" (click)="sidebarOpen.set(!sidebarOpen())">
            {{ sidebarOpen() ? 'ซ่อนต้นไม้' : 'แสดงต้นไม้' }}
          </button>
        </app-sf-app-bar>
        <app-sf-menu-bar [items]="menu" [stateMotion]="true" motion="none" (select)="onMenu($event)" />
        <p class="fine">{{ menuNote() }}</p>
        <app-sf-breadcrumb [items]="crumbs" [enableNavigation]="false" motion="none" />
        <div id="showcase-workspace-frame" class="frame">
          <app-sf-sidebar
            target="#showcase-workspace-frame"
            type="Push"
            width="220px"
            height="100%"
            [(isOpen)]="sidebarOpen"
            [closeOnDocumentClick]="false"
            motion="none"
          >
            <div class="tree-pad">
              <app-sf-tree-view
                [nodes]="tree"
                [fullRowSelect]="true"
                [loadOnDemand]="false"
                motion="none"
                (nodeSelected)="onNode($event)"
              />
            </div>
          </app-sf-sidebar>
          <div class="pane">
            <p class="fine">{{ treeNote() }}</p>
            <app-sf-tabs
              [items]="openDocs"
              [selected]="tabIndex()"
              [stateMotion]="true"
              height="auto"
              (selectedChange)="tabIndex.set($event)"
            />
            <app-sf-carousel
              [items]="slides"
              [(selectedIndex)]="tabIndex"
              [loop]="true"
              [showIndicators]="true"
              buttonsVisibility="Hidden"
              height="150px"
              motion="none"
            />
            <app-sf-accordion [items]="details" expandMode="Single" [expandedIndices]="openPanels" motion="none" />
          </div>
        </div>
      </div>
    </app-section-card>

    <app-section-card title="ทางลัดเอกสาร" subtitle="ปุ่มลัดอยู่มุมขวาล่างของกรอบนี้" variant="nested" [delay]="40">
      <app-sf-speed-dial
        [items]="dialItems"
        mode="Linear"
        direction="Up"
        position="BottomRight"
        openIconCss="e-icons e-plus"
        closeIconCss="e-icons e-close"
        (itemClick)="onDial($event)"
      />
      <p class="fine">{{ dialNote() }}</p>
    </app-section-card>
  `,
  styles: `
    :host { display: grid; gap: var(--space-3-5); min-width: 0; }
    .chrome { display: grid; gap: var(--space-2); min-width: 0; }
    .mark {
      display: inline-grid;
      place-items: center;
      width: 28px;
      height: 28px;
      border-radius: var(--radius-xs);
      background: var(--primary-bright, var(--brand-2));
      color: var(--on-primary);
      font-size: var(--text-sm);
      font-weight: 700;
    }
    .frame {
      position: relative;
      display: flex;
      height: 640px;
      overflow: hidden;
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-md);
    }
    .tree-pad { padding: var(--space-2) var(--space-1); }
    .pane {
      flex: 1;
      min-width: 0;
      padding: var(--space-3);
      overflow: auto;
      display: grid;
      gap: var(--space-3);
      align-content: start;
    }
  `,
})
export class ShowcaseWorkspaceScreen {
  protected readonly menu = MENU;
  protected readonly crumbs = CRUMBS;
  protected readonly tree = TREE;
  protected readonly openDocs = OPEN_DOCS;
  protected readonly slides = SLIDES;
  protected readonly details = DETAILS;
  protected readonly openPanels = [0];
  protected readonly dialItems = DIAL;
  protected readonly sidebarOpen = signal(true);
  protected readonly tabIndex = signal(0);
  protected readonly menuNote = signal('เลือกคำสั่งจากแถบเมนูของคลังนี้');
  protected readonly treeNote = signal('เลือกแฟ้มจากต้นไม้เพื่อเปิดแท็บ');
  protected readonly dialNote = signal('ยังไม่ได้กดทางลัด');

  protected onMenu(event: MenuEventArgs): void {
    this.menuNote.set(event.item?.text ? `คำสั่ง: ${event.item.text}` : 'เลือกคำสั่งจากแถบเมนูของคลังนี้');
  }

  protected onNode(id: string): void {
    const index = this.openDocs.findIndex((doc) => doc.id === id);
    this.treeNote.set(NODE_LABELS[id] ?? id);
    if (index >= 0) this.tabIndex.set(index);
  }

  protected onDial(event: SpeedDialItemEventArgs): void {
    const label = event.item?.text || 'ทางลัด';
    this.dialNote.set(`กด «${label}» ในมินิแอป ไม่ได้บันทึกจริง`);
  }
}
