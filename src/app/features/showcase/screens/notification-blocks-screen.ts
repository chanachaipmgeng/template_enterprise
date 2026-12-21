import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  NotificationAlertErrorComponent,
  NotificationMessageUndoComponent,
  NotificationPanelChipsComponent,
  NotificationPanelProgressComponent,
  NotificationPanelTabsComponent,
  NotificationSidebarTabsComponent,
  NotificationSidebarTransactionsComponent,
  NotificationSimpleComponent,
  NotificationToastActionsComponent,
  NotificationToastPromoComponent,
  type NotificationActionEvent,
  type NotificationItem,
} from '../../../shared/ui';
import type { NotificationTab } from '../../../shared/ui/notification/notification-tabs';

interface NotificationCase {
  id: string;
  title: string;
  description: string;
  snippet: string;
  /** Fixed height of the stage for sidebars. */
  tall?: boolean;
}

const CASES: readonly NotificationCase[] = [
  {
    id: 'panel-tabs',
    title: 'แผงแจ้งเตือนแบบแท็บ',
    description: 'แท็บทั้งหมด ติดตาม และเก็บถาวร ตัวเลขข้างแท็บคือจำนวนที่ยังไม่อ่าน แถวคำขอมีปุ่มอนุมัติและปฏิเสธ กดแถวเพื่อทำเครื่องหมายว่าอ่านแล้ว นี่คือแผงเดียวกับที่เปิดจากกระดิ่งบนส่วนหัว',
    snippet: `<app-notification-panel-tabs [items]="items" (action)="onAction($event)" (markAll)="markAll()" (closed)="close()" />`,
  },
  {
    id: 'panel-progress',
    title: 'แผงพร้อมแถบอัปโหลด',
    description: 'ด้านบนของแผงมีไฟล์ที่กำลังอัปโหลด แถบความคืบหน้า และปุ่มยกเลิกหรืออัปโหลดไฟล์อื่น ส่วนล่างเป็นรายการข้อความของกลุ่ม',
    snippet: `<app-notification-panel-progress uploadTitle="กำลังอัปโหลด 'ใบเสนอราคา.xlsx'" [loaded]="50" [total]="100" [items]="items" (cancelled)="cancel()" (another)="another()" />`,
  },
  {
    id: 'panel-chips',
    title: 'แผงข้อความและสายโทรเข้า พร้อมชิปกรอง',
    description: 'สองแท็บคือข้อความและสายโทรเข้า ใต้แท็บมีชิปทั้งหมด ยังไม่อ่าน และกล่าวถึงฉัน กรองได้ในแต่ละแท็บ',
    snippet: `<app-notification-panel-chips [tabs]="[{ id: 'messages', label: 'ข้อความ' }, { id: 'calls', label: 'สายโทรเข้า' }]" [items]="items" groupLabel="สำคัญ" />`,
  },
  {
    id: 'sidebar-tabs',
    title: 'แถบข้างแจ้งเตือนแบบหลายแท็บ',
    description: 'ห้าแท็บ เลือกโมดูลจากรายการ สลับดูเฉพาะที่ยังไม่อ่าน และทำเครื่องหมายอ่านแล้วทั้งแท็บ เหมาะกับศูนย์แจ้งเตือนของระบบตั๋วหรือคำขอ',
    snippet: `<app-notification-sidebar-tabs [tabs]="tabs" [modules]="['คำขอ', 'งานซ่อม']" [items]="items" periodLabel="การแจ้งเตือน 30 วันล่าสุด" />`,
    tall: true,
  },
  {
    id: 'sidebar-transactions',
    title: 'แถบข้างธุรกรรมแบ่งตามวัน',
    description: 'แถวถูกแบ่งเป็นวันนี้ เมื่อวาน และวันที่ สำเร็จหรือล้มเหลวบอกด้วยไอคอนและข้อความหัวเรื่อง แต่ละแถวมีลิงก์ดูรายละเอียด และเลือกหมวดจากรายการได้',
    snippet: `<app-notification-sidebar-transactions [items]="items" [categories]="['ธุรกรรม', 'การชำระเงิน']" (linkClick)="open($event)" />`,
    tall: true,
  },
  {
    id: 'toast-actions',
    title: 'ประกาศฟีเจอร์ใหม่พร้อมสองทางเลือก',
    description: 'การ์ดมีภาพประกอบ หัวข้อ ข้อความ และปุ่มดูเลยกับไว้ทีหลัง',
    snippet: `<app-notification-toast-actions title="มีฟีเจอร์ใหม่แล้ว" text="ดูอัปเดตล่าสุดตอนนี้หรือไว้ทีหลัง" (primary)="see()" (secondary)="later()" />`,
  },
  {
    id: 'toast-promo',
    title: 'โปรโมชันพร้อมปุ่มปิด',
    description: 'หัวข้อมีปุ่มปิดที่มุมขวา มีภาพประกอบ ข้อความสั้น และปุ่มเดียวชวนให้ทำต่อ',
    snippet: `<app-notification-toast-promo title="ทดลองใช้ใกล้หมดแล้ว" text="สิทธิ์ทดลองจะหมดใน 2 วัน" actionLabel="อัปเกรดเลย" (action)="upgrade()" (closed)="hide()" />`,
  },
  {
    id: 'message-undo',
    title: 'ข้อความยืนยันพร้อมดูและเลิกทำ',
    description: 'บรรทัดเดียว ยืนยันว่าส่งข้อความแล้ว มีปุ่มดูและเลิกทำอยู่ข้างกัน และปุ่มปิด',
    snippet: `<app-notification-message-undo title="ส่งข้อความแล้ว" (view)="view()" (undo)="undo()" (closed)="hide()" />`,
  },
  {
    id: 'simple',
    title: 'แจ้งเตือนแบบเรียบง่าย',
    description: 'ไอคอนสถานะ ข้อความสั้น และปุ่มปิด ใช้ tone เปลี่ยนเป็นข้อมูล คำเตือน หรือข้อผิดพลาดได้',
    snippet: `<app-notification-simple title="ส่งอีเมลแล้ว" tone="success" (closed)="hide()" />`,
  },
  {
    id: 'alert-error',
    title: 'แจ้งข้อผิดพลาดพร้อมวิธีแก้',
    description: 'สีแดงพร้อมไอคอนและข้อความ มีปุ่มลองอีกครั้ง ผู้ใช้โปรแกรมอ่านหน้าจอจะได้ยินทันทีเพราะใช้ role alert',
    snippet: `<app-notification-alert-error title="เกิดข้อผิดพลาด" text="คำขอของคุณมีปัญหา" (retry)="retry()" />`,
  },
];

const NOW = Date.now();
const ago = (minutes: number) => new Date(NOW - minutes * 60_000).toISOString();

const TABS_ITEMS: NotificationItem[] = [
  {
    id: 't1',
    person: 'สมหญิง ศรีสุข',
    title: 'ขอสิทธิ์แก้ไขเอกสารระบบดีไซน์',
    at: ago(5),
    tags: ['following'],
    actions: [
      { id: 'accept', label: 'อนุมัติ', kind: 'primary' },
      { id: 'deny', label: 'ปฏิเสธ', kind: 'flat' },
    ],
  },
  {
    id: 't2',
    person: 'ดวงใจ คงมั่น',
    title: 'เพิ่มไฟล์ในโครงการโหมดมืด',
    at: ago(60),
    tags: ['following'],
    actions: [
      { id: 'accept', label: 'อนุมัติ', kind: 'primary' },
      { id: 'deny', label: 'ปฏิเสธ', kind: 'flat' },
    ],
  },
  { id: 't3', person: 'รัชนี ลีลา', title: 'สร้างคอมโพเนนต์ใหม่เสร็จแล้ว', timeLabel: '13:12 น.', read: true },
  { id: 't4', person: 'ลลิตา กรีนวัลย์', title: 'กล่าวถึงคุณใน เขียนปุ่มใหม่…', timeLabel: '13:52 น.', read: true, tags: ['following'] },
  { id: 't5', tone: 'info', glyph: 'file', title: 'รายงานสรุปไตรมาสพร้อมแล้ว', at: ago(60 * 24 * 6), read: true, tags: ['archive'] },
];

const PROGRESS_ITEMS: NotificationItem[] = [
  { id: 'p1', person: 'สุเทพ ใจกว้าง', title: 'สุเทพ ใจกว้าง', text: 'ช่วยตรวจเอกสารล่าสุดที่โพสต์ในกลุ่มหน่อย', at: ago(60 * 24) },
  { id: 'p2', person: 'ดวงใจ คงมั่น', title: 'ดวงใจ คงมั่น', text: 'ช่วยตรวจเอกสารล่าสุดที่โพสต์ในกลุ่มหน่อย', at: ago(60 * 24 * 4), read: true },
];

const CHIP_TABS: NotificationTab[] = [
  { id: 'messages', label: 'ข้อความ' },
  { id: 'calls', label: 'สายโทรเข้า' },
];

const CHIP_ITEMS: NotificationItem[] = [
  { id: 'c1', person: 'ลลิตา กรีนวัลย์', title: 'ส่งข้อความถึงคุณ', text: 'สวัสดีค่ะ คุณรัชนี ในแชตกับคุณ', timeLabel: '09:46 น.', tags: ['messages', 'mention'] },
  { id: 'c2', person: 'โอลิเวีย อดัมส์', title: 'ส่งข้อความถึงคุณ', text: 'สวัสดีค่ะ คุณดวงใจ ในแชตกับคุณ', timeLabel: '09:46 น.', tags: ['messages'] },
  { id: 'c3', person: 'โสภา มาร์ติเนซ', title: 'ส่งข้อความถึงคุณ', text: 'สวัสดีค่ะ คุณจอห์น ในแชตกับคุณ', timeLabel: '09:46 น.', read: true, tags: ['messages'] },
  { id: 'c4', person: 'ทอม แฮร์ริส', title: 'โทรเข้าที่ไม่ได้รับ', text: '3 ครั้งในวันนี้', timeLabel: '08:20 น.', glyph: 'phone', tone: 'warning', tags: ['calls'] },
  { id: 'c5', person: 'สมชาย ใจดี', title: 'โทรเข้าที่ไม่ได้รับ', timeLabel: '07:55 น.', glyph: 'phone', tone: 'warning', read: true, tags: ['calls', 'mention'] },
];

const SIDE_TABS: NotificationTab[] = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'focused', label: 'สำคัญ' },
  { id: 'others', label: 'อื่นๆ' },
  { id: 'mention', label: 'กล่าวถึงฉัน' },
  { id: 'watching', label: 'ติดตาม' },
];

const SIDE_ITEMS: NotificationItem[] = [
  {
    id: 's1',
    person: 'สุเทพ ใจกว้าง',
    title: 'ใกล้เกินกำหนดเวลาแก้ไข',
    text: '#98724 ครบกำหนด 16 ธ.ค. 2569 10:58 น. เรื่อง "สีเมื่อชี้และเลือกไม่ตรงกันทุกธีม"',
    at: ago(30),
    tags: ['focused', 'งานซ่อม'],
  },
  {
    id: 's2',
    person: 'มานี รักดี',
    title: 'มีการตอบกลับใหม่',
    text: '#98725 ทอมเพิ่มคำตอบในเรื่อง "ขอไอคอนที่แสดงเมื่อวางเป็นลูกในตารางต้นไม้"',
    at: ago(90),
    tags: ['mention', 'คำขอ'],
  },
  {
    id: 's3',
    person: 'ดวงใจ คงมั่น',
    title: 'มีงานมอบหมายให้คุณ',
    text: '#98726 โอลิเวียมอบหมายเรื่อง "ขอไอคอนที่แสดงเมื่อวางเป็นลูก" ให้คุณ',
    at: ago(60 * 5),
    read: true,
    tags: ['others', 'คำขอ'],
  },
  {
    id: 's4',
    person: 'ลลิตา กรีนวัลย์',
    title: 'เพิ่มบันทึกสาธารณะ',
    text: '#98728 ระบบอัตโนมัติเพิ่มบันทึกในเรื่อง "ตรวจธีมสำหรับตัวจัดการไฟล์"',
    at: ago(60 * 28),
    tags: ['watching', 'งานซ่อม'],
  },
];

const TX_ITEMS: NotificationItem[] = [
  {
    id: 'x1',
    tone: 'success',
    glyph: 'card',
    title: 'ขายบัตรของขวัญสำเร็จ',
    text: 'ขายบัตรสตรีม มูลค่า ฿7,000 เรียบร้อย เงินเข้ากระเป๋าแล้ว',
    at: ago(25),
    link: 'ดูรายละเอียด',
    tags: ['ธุรกรรม'],
  },
  {
    id: 'x2',
    tone: 'success',
    glyph: 'check',
    title: 'ธุรกรรมสำเร็จ',
    text: 'โอนเงิน ฿12,500 ดำเนินการเรียบร้อย',
    at: ago(110),
    link: 'ดูรายละเอียด',
    tags: ['ธุรกรรม'],
  },
  {
    id: 'x3',
    tone: 'error',
    glyph: 'error',
    title: 'ธุรกรรมไม่สำเร็จ',
    text: 'ไม่สามารถตัดเงินพร้อมเพย์ ฿600 ได้ กรุณาลองอีกครั้ง',
    at: ago(60 * 26),
    link: 'ดูรายละเอียด',
    read: true,
    tags: ['การชำระเงิน'],
  },
  {
    id: 'x4',
    tone: 'success',
    glyph: 'check',
    title: 'ธุรกรรมสำเร็จ',
    text: 'ชำระค่าบริการรายเดือน ฿1,290 เรียบร้อย',
    at: ago(60 * 50),
    link: 'ดูรายละเอียด',
    read: true,
    tags: ['การชำระเงิน'],
  },
];

@Component({
  selector: 'app-showcase-notification-blocks-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NotificationPanelTabsComponent,
    NotificationPanelProgressComponent,
    NotificationPanelChipsComponent,
    NotificationSidebarTabsComponent,
    NotificationSidebarTransactionsComponent,
    NotificationToastActionsComponent,
    NotificationToastPromoComponent,
    NotificationMessageUndoComponent,
    NotificationSimpleComponent,
    NotificationAlertErrorComponent,
  ],
  template: `
    <div class="ui-stack nb-gallery">
      <p class="ui-lead">
        บล็อกแจ้งเตือนใน <code>shared/ui/notification</code> มี 10 แบบ แผงและแถบข้างสำหรับศูนย์แจ้งเตือน กับการ์ดแจ้งเตือนในหน้าสำหรับยืนยัน โปรโมต และแจ้งข้อผิดพลาด
        แผงแท็บแบบแรกคือแผงที่เปิดจากกระดิ่งบนส่วนหัวของแอป ปุ่มกด Esc ปิดแผงและคืนโฟกัสให้กระดิ่ง
      </p>

      @for (c of cases; track c.id) {
        <section class="nb-case" [attr.aria-labelledby]="'nb-' + c.id">
          <div class="nb-meta">
            <h3 class="nb-title" [id]="'nb-' + c.id">{{ c.title }}</h3>
            <p class="ui-header-sub">{{ c.description }}</p>
          </div>

          <div class="nb-demo" [class.is-tall]="c.tall">
            <!-- A block starts when it scrolls into view, so its rise is seen. -->
            @defer (on viewport) {
              @if (hidden()[c.id]) {
                <button type="button" class="e-btn e-small e-outline ui-press" (click)="show(c.id)">แสดงอีกครั้ง</button>
              } @else {
                @switch (c.id) {
                  @case ('panel-tabs') {
                    <app-notification-panel-tabs
                      [items]="tabsItems"
                      (opened)="log(c.id, 'เปิด › ' + $event.title)"
                      (action)="onAction(c.id, $event)"
                      (markAll)="log(c.id, 'ทำเครื่องหมายว่าอ่านแล้วทั้งหมด')"
                      (closed)="hide(c.id, 'ปิดแผง')"
                      (viewAll)="log(c.id, 'ดูทั้งหมด')"
                    />
                  }
                  @case ('panel-progress') {
                    <app-notification-panel-progress
                      uploadTitle="กำลังอัปโหลด 'ใบเสนอราคา-ฉบับสมบูรณ์.xlsx'"
                      uploadText="โปรดรอสักครู่ ระบบกำลังอัปโหลดไฟล์ของคุณ"
                      [loaded]="50"
                      [total]="100"
                      [items]="progressItems"
                      (cancelled)="log(c.id, 'ยกเลิกการอัปโหลด')"
                      (another)="log(c.id, 'อัปโหลดไฟล์อื่น')"
                      (opened)="log(c.id, 'เปิด › ' + $event.title)"
                      (closed)="hide(c.id, 'ปิดแผง')"
                      (viewAll)="log(c.id, 'ดูทั้งหมด')"
                    />
                  }
                  @case ('panel-chips') {
                    <app-notification-panel-chips
                      [tabs]="chipTabs"
                      [items]="chipItems"
                      groupLabel="สำคัญ"
                      (opened)="log(c.id, 'เปิด › ' + $event.title)"
                      (filterChange)="log(c.id, 'ตัวกรอง › ' + $event)"
                      (closed)="hide(c.id, 'ปิดแผง')"
                    />
                  }
                  @case ('sidebar-tabs') {
                    <app-notification-sidebar-tabs
                      [tabs]="sideTabs"
                      [modules]="modules"
                      [items]="sideItems"
                      periodLabel="การแจ้งเตือน 30 วันล่าสุด"
                      (opened)="log(c.id, 'เปิด › ' + $event.title)"
                      (markAll)="log(c.id, 'ทำเครื่องหมายว่าอ่านแล้วทั้งแท็บ')"
                      (closed)="hide(c.id, 'ปิดแถบข้าง')"
                    />
                  }
                  @case ('sidebar-transactions') {
                    <app-notification-sidebar-transactions
                      [items]="txItems"
                      [categories]="categories"
                      (opened)="log(c.id, 'เปิด › ' + $event.title)"
                      (linkClick)="log(c.id, 'ดูรายละเอียด › ' + $event.title)"
                      (markAll)="log(c.id, 'ทำเครื่องหมายว่าอ่านแล้วทั้งหมด')"
                      (closed)="hide(c.id, 'ปิดแถบข้าง')"
                    />
                  }
                  @case ('toast-actions') {
                    <app-notification-toast-actions
                      title="มีฟีเจอร์ใหม่แล้ว"
                      text="ดูอัปเดตล่าสุดเพื่อให้ใช้งานได้ดียิ่งขึ้น จะดูตอนนี้หรือไว้ทีหลังก็ได้"
                      (primary)="log(c.id, 'กด ดูเลย')"
                      (secondary)="log(c.id, 'กด ไว้ทีหลัง')"
                    />
                  }
                  @case ('toast-promo') {
                    <app-notification-toast-promo
                      title="ทดลองใช้ใกล้หมดแล้ว"
                      text="สิทธิ์ทดลองใช้ฟรีจะหมดใน 2 วัน อัปเกรดตอนนี้เพื่อใช้ฟีเจอร์พรีเมียมต่อ"
                      actionLabel="อัปเกรดเลย"
                      (action)="log(c.id, 'กด อัปเกรดเลย')"
                      (closed)="hide(c.id, 'ปิดการ์ด')"
                    />
                  }
                  @case ('message-undo') {
                    <app-notification-message-undo
                      title="ส่งข้อความแล้ว"
                      (view)="log(c.id, 'กด ดู')"
                      (undo)="log(c.id, 'กด เลิกทำ')"
                      (closed)="hide(c.id, 'ปิดการ์ด')"
                    />
                  }
                  @case ('simple') {
                    <app-notification-simple title="ส่งอีเมลแล้ว" (closed)="hide(c.id, 'ปิดการ์ด')" />
                  }
                  @case ('alert-error') {
                    <app-notification-alert-error
                      title="เกิดข้อผิดพลาด"
                      text="คำขอของคุณมีปัญหา กรุณาลองอีกครั้ง"
                      (retry)="log(c.id, 'กด ลองอีกครั้ง')"
                    />
                  }
                }
              }
            } @placeholder {
              <div class="nb-hold"></div>
            }
          </div>

          <p class="nb-last" aria-live="polite">
            <span class="ui-eyebrow">เหตุการณ์ล่าสุด</span>
            {{ events()[c.id] || 'ยังไม่มี' }}
          </p>
          <details class="nb-code">
            <summary>วิธีใช้</summary>
            <pre><code>{{ c.snippet }}</code></pre>
          </details>
        </section>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .nb-gallery { --ui-gap: var(--space-6); }
    .nb-case { display: grid; gap: var(--space-2); min-width: 0; }
    .nb-meta { display: grid; gap: var(--space-0-5); }
    .nb-title { margin: 0; font-size: var(--text-lg); }
    .nb-demo { min-width: 0; }
    .nb-demo.is-tall { height: 540px; max-width: 440px; }
    .nb-hold { min-height: 120px; }
    .nb-last { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .nb-code summary { cursor: pointer; color: var(--muted); font-size: var(--text-sm); }
    .nb-code pre {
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
export class ShowcaseNotificationBlocksScreen {
  protected readonly cases = CASES;
  protected readonly tabsItems = TABS_ITEMS;
  protected readonly progressItems = PROGRESS_ITEMS;
  protected readonly chipTabs = CHIP_TABS;
  protected readonly chipItems = CHIP_ITEMS;
  protected readonly sideTabs = SIDE_TABS;
  protected readonly sideItems = SIDE_ITEMS;
  protected readonly modules = ['คำขอ', 'งานซ่อม'];
  protected readonly txItems = TX_ITEMS;
  protected readonly categories = ['ธุรกรรม', 'การชำระเงิน'];

  protected readonly events = signal<Record<string, string>>({});
  protected readonly hidden = signal<Record<string, boolean>>({});

  protected log(caseId: string, text: string): void {
    this.events.update((current) => ({ ...current, [caseId]: text }));
  }

  protected onAction(caseId: string, event: NotificationActionEvent): void {
    this.log(caseId, `${event.action.label} › ${event.item.title}`);
  }

  /** Closing a block hides it; a button brings it back so the demo can be tried again. */
  protected hide(caseId: string, text: string): void {
    this.log(caseId, text);
    this.hidden.update((current) => ({ ...current, [caseId]: true }));
  }

  protected show(caseId: string): void {
    this.hidden.update((current) => ({ ...current, [caseId]: false }));
  }
}
