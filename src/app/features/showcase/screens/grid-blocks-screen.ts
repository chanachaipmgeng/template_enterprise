import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  GridAssetsComponent,
  GridInvoicesComponent,
  GridLeadsComponent,
  GridPermissionsComponent,
  GridSalesPerformanceComponent,
  GridTicketsComponent,
  type GridAsset,
  type GridBarAction,
  type GridInvoice,
  type GridLead,
  type GridPermissionGroup,
  type GridRep,
  type GridRole,
  type GridTicket,
} from '../../../shared/ui';

interface GridCase {
  id: string;
  title: string;
  description: string;
  /** Height held while the block waits to scroll into view. */
  hold: number;
  snippet: string;
}

const CASES: readonly GridCase[] = [
  {
    id: 'leads',
    title: 'ตารางลูกค้าเป้าหมายพร้อมเลือกหลายแถว',
    description:
      'ติ๊กแถวแล้วแถบด้านบนเลื่อนลงมาพร้อมตัวเลขที่นับขึ้น มีปุ่มทำกับหลายแถวและปุ่มล้างการเลือก ช่องแรกแสดงอวาตาร์ ชื่อ และอีเมล',
    hold: 560,
    snippet: `<app-grid-leads title="ลูกค้าเป้าหมาย" [rows]="leads" [bulkActions]="actions" (bulk)="onBulk($event)" />`,
  },
  {
    id: 'tickets',
    title: 'ตารางงานแจ้งซ่อมพร้อมตัวกรองสถานะ',
    description: 'ชิปสถานะกรองแถวและบอกจำนวน ความสำคัญและสถานะเป็นป้ายสี ผู้รับผิดชอบแสดงอวาตาร์พร้อมอีเมล',
    hold: 520,
    snippet: `<app-grid-tickets title="งานแจ้งซ่อม" [rows]="tickets" />`,
  },
  {
    id: 'invoices',
    title: 'ตารางใบแจ้งหนี้พร้อมสรุปยอด',
    description: 'การ์ดสรุปยอดนับขึ้นเมื่อเลื่อนเข้าจอ คอลัมน์เงินชิดขวา ท้ายตารางมียอดรวม และท้ายแถวมีปุ่มดูและพิมพ์',
    hold: 640,
    snippet: `<app-grid-invoices title="ใบแจ้งหนี้" [rows]="invoices" (action)="onInvoice($event)" />`,
  },
  {
    id: 'assets',
    title: 'ตารางทรัพย์สินพร้อมแก้ไขและลบ',
    description: 'ปุ่มแก้ไขเปิดฟอร์มเล็กเหนือตาราง ปุ่มลบถามยืนยันก่อนเอาแถวออก ผู้ใช้งานว่างแสดงขีด',
    hold: 560,
    snippet: `<app-grid-assets title="ทรัพย์สินองค์กร" [rows]="assets" (changed)="onAsset($event)" />`,
  },
  {
    id: 'sales',
    title: 'ตารางผลงานทีมขาย',
    description: 'จัดอันดับตามยอดขาย อันดับหนึ่งมีวงกลมไล่สีและป้ายกำกับ แถบเทียบเป้ายืดออกเมื่อแถวเข้าจอ คะแนนใช้สีตามระดับ',
    hold: 480,
    snippet: `<app-grid-sales-performance title="ผลงานทีมขาย" [rows]="reps" />`,
  },
  {
    id: 'permissions',
    title: 'ตารางสิทธิ์การใช้งาน',
    description: 'จัดกลุ่มตามหมวด กดปุ่มกลมเพื่อให้หรือถอนสิทธิ์ ตารางไม่วาดใหม่ตอนกด จำนวนสิทธิ์ของแต่ละบทบาทอัปเดตทันที',
    hold: 640,
    snippet: `<app-grid-permissions title="สิทธิ์ตามบทบาท" [groups]="groups" [roles]="roles" (permissionChange)="onChange($event)" />`,
  },
];

const LEADS: GridLead[] = [
  { code: 'L-1001', name: 'วรากร ศรีสวัสดิ์', email: 'worakorn@example.co.th', status: 'ใหม่', interest: 'สูง', nextContact: '2026-12-24', owner: 'สมชาย', source: 'เว็บไซต์', revenue: 480000 },
  { code: 'L-1002', name: 'ปิยะนุช แก้วมณี', email: 'piyanuch@example.co.th', status: 'ติดต่อแล้ว', interest: 'กลาง', nextContact: '2026-12-28', owner: 'วิภา', source: 'งานแสดงสินค้า', revenue: 250000 },
  { code: 'L-1003', name: 'ธีรภัทร ใจกล้า', email: 'teeraphat@example.co.th', status: 'ผ่านเกณฑ์', interest: 'สูง', nextContact: '2026-12-23', owner: 'สมชาย', source: 'แนะนำต่อ', revenue: 920000 },
  { code: 'L-1004', name: 'กนกวรรณ เพชรดี', email: 'kanokwan@example.co.th', status: 'ยังไม่ชัดเจน', interest: 'ต่ำ', nextContact: '2027-01-06', owner: 'นภา', source: 'โฆษณาออนไลน์', revenue: 90000 },
  { code: 'L-1005', name: 'อนุชา บุญมา', email: 'anucha@example.co.th', status: 'ใหม่', interest: 'กลาง', nextContact: '2026-12-30', owner: 'วิภา', source: 'เว็บไซต์', revenue: 310000 },
  { code: 'L-1006', name: 'สุภาพร ทองคำ', email: 'supaporn@example.co.th', status: 'ติดต่อแล้ว', interest: 'สูง', nextContact: '2026-12-26', owner: 'ธนากร', source: 'อีเมล', revenue: 640000 },
  { code: 'L-1007', name: 'พิชัย วงศ์ใหญ่', email: 'pichai@example.co.th', status: 'ผ่านเกณฑ์', interest: 'กลาง', nextContact: '2027-01-10', owner: 'นภา', source: 'งานแสดงสินค้า', revenue: 410000 },
  { code: 'L-1008', name: 'รัตนา มั่นคง', email: 'rattana@example.co.th', status: 'ยังไม่ชัดเจน', interest: 'ต่ำ', nextContact: '2027-01-15', owner: 'ธนากร', source: 'แนะนำต่อ', revenue: 120000 },
];

const LEAD_ACTIONS: GridBarAction[] = [
  { id: 'assign', label: 'มอบหมาย', iconCss: 'e-icons e-people' },
  { id: 'export', label: 'ส่งออก', iconCss: 'e-icons e-export' },
];

const TICKETS: GridTicket[] = [
  { code: 'T-2101', summary: 'เครื่องพิมพ์ชั้น 2 พิมพ์ไม่ออก', category: 'อุปกรณ์สำนักงาน', estimate: '2 ชม.', due: '2026-12-23', priority: 'กลาง', assignee: 'ธนากร ทองดี', assigneeEmail: 'thanakorn@example.co.th', status: 'กำลังแก้ไข' },
  { code: 'T-2102', summary: 'เข้าระบบ VPN ไม่ได้จากที่บ้าน', category: 'เครือข่าย', estimate: '1 ชม.', due: '2026-12-22', priority: 'สูง', assignee: 'นภา รุ่งเรือง', assigneeEmail: 'napa@example.co.th', status: 'กำลังแก้ไข' },
  { code: 'T-2103', summary: 'ขอติดตั้งโปรแกรมออกแบบเพิ่ม 3 เครื่อง', category: 'ซอฟต์แวร์', estimate: '4 ชม.', due: '2026-12-29', priority: 'ต่ำ', assignee: 'วิภา ศรีสุข', assigneeEmail: 'wipa@example.co.th', status: 'ยังไม่เริ่ม' },
  { code: 'T-2104', summary: 'อีเมลองค์กรเต็มโควตา', category: 'อีเมล', estimate: '30 นาที', due: '2026-12-22', priority: 'กลาง', assignee: 'สมชาย ใจดี', assigneeEmail: 'somchai@example.co.th', status: 'แก้ไขแล้ว' },
  { code: 'T-2105', summary: 'เปลี่ยนจอภาพห้องประชุมใหญ่', category: 'อุปกรณ์สำนักงาน', estimate: '3 ชม.', due: '2026-12-31', priority: 'ต่ำ', assignee: 'ธนากร ทองดี', assigneeEmail: 'thanakorn@example.co.th', status: 'ยังไม่เริ่ม' },
  { code: 'T-2106', summary: 'ระบบลงเวลาแสดงเวลาผิด', category: 'ซอฟต์แวร์', estimate: '2 ชม.', due: '2026-12-24', priority: 'สูง', assignee: 'นภา รุ่งเรือง', assigneeEmail: 'napa@example.co.th', status: 'กำลังแก้ไข' },
  { code: 'T-2107', summary: 'รีเซ็ตรหัสผ่านพนักงานใหม่', category: 'บัญชีผู้ใช้', estimate: '15 นาที', due: '2026-12-22', priority: 'กลาง', assignee: 'วิภา ศรีสุข', assigneeEmail: 'wipa@example.co.th', status: 'แก้ไขแล้ว' },
  { code: 'T-2108', summary: 'Wi-Fi ชั้น 3 สัญญาณหลุดบ่อย', category: 'เครือข่าย', estimate: '5 ชม.', due: '2027-01-05', priority: 'สูง', assignee: 'สมชาย ใจดี', assigneeEmail: 'somchai@example.co.th', status: 'ยังไม่เริ่ม' },
];

const INVOICES: GridInvoice[] = [
  { code: 'INV-501', customer: 'บริษัท สยามเทค จำกัด', email: 'billing@siamtech.example', date: '2026-12-02', item: 'ค่าบริการรายเดือน', quantity: 1, total: 48000, status: 'ชำระแล้ว', due: '2026-12-16', method: 'โอนเงิน' },
  { code: 'INV-502', customer: 'ห้างหุ้นส่วน ภูเก็ตโฮม', email: 'account@phukethome.example', date: '2026-12-05', item: 'ติดตั้งระบบ', quantity: 2, total: 126000, status: 'รอชำระ', due: '2026-12-26', method: 'โอนเงิน' },
  { code: 'INV-503', customer: 'บริษัท เหนือฟ้า จำกัด', email: 'finance@nuafa.example', date: '2026-11-18', item: 'ใบอนุญาตซอฟต์แวร์', quantity: 10, total: 85000, status: 'เกินกำหนด', due: '2026-12-03', method: 'เช็ค' },
  { code: 'INV-504', customer: 'โรงเรียนอนุบาลดาวเรือง', email: 'office@daorueang.example', date: '2026-12-08', item: 'อบรมการใช้งาน', quantity: 3, total: 27000, status: 'ชำระแล้ว', due: '2026-12-22', method: 'บัตรเครดิต' },
  { code: 'INV-505', customer: 'บริษัท ภูมิใจ ก่อสร้าง', email: 'ap@phumjai.example', date: '2026-12-10', item: 'ค่าบำรุงรักษา', quantity: 1, total: 36000, status: 'รอชำระ', due: '2026-12-30', method: 'โอนเงิน' },
  { code: 'INV-506', customer: 'คลินิกสุขภาพดี', email: 'hello@sukkhapapdee.example', date: '2026-11-25', item: 'ค่าบริการรายเดือน', quantity: 1, total: 18000, status: 'ชำระแล้ว', due: '2026-12-09', method: 'โอนเงิน' },
  { code: 'INV-507', customer: 'บริษัท ขนส่งรวดเร็ว จำกัด', email: 'acc@fasttrans.example', date: '2026-12-12', item: 'พัฒนาโมดูลเพิ่ม', quantity: 1, total: 240000, status: 'รอชำระ', due: '2027-01-11', method: 'โอนเงิน' },
  { code: 'INV-508', customer: 'ร้านกาแฟบ้านสวน', email: 'baansuan@example.co.th', date: '2026-11-20', item: 'ติดตั้งระบบ POS', quantity: 2, total: 32000, status: 'เกินกำหนด', due: '2026-12-04', method: 'เงินสด' },
];

const ASSETS: GridAsset[] = [
  { code: 'A-3001', name: 'แล็ปท็อป ThinkBook 14', category: 'คอมพิวเตอร์', serial: 'TB14-88213', warrantyEnds: '2027-08-15', status: 'ใช้งานอยู่', assignee: 'สมชาย ใจดี' },
  { code: 'A-3002', name: 'จอภาพ 27 นิ้ว', category: 'อุปกรณ์ต่อพ่วง', serial: 'MN27-41090', warrantyEnds: '2027-03-02', status: 'ใช้งานอยู่', assignee: 'วิภา ศรีสุข' },
  { code: 'A-3003', name: 'เครื่องพิมพ์เลเซอร์', category: 'อุปกรณ์สำนักงาน', serial: 'LP20-10442', warrantyEnds: '2026-12-31', status: 'ซ่อมบำรุง', assignee: '' },
  { code: 'A-3004', name: 'สวิตช์เครือข่าย 24 พอร์ต', category: 'เครือข่าย', serial: 'SW24-77310', warrantyEnds: '2028-01-20', status: 'ใช้งานอยู่', assignee: '' },
  { code: 'A-3005', name: 'โปรเจกเตอร์ห้องประชุม', category: 'อุปกรณ์สำนักงาน', serial: 'PJ55-20931', warrantyEnds: '2027-06-10', status: 'รอรับของ', assignee: '' },
  { code: 'A-3006', name: 'แท็บเล็ตสำหรับงานภาคสนาม', category: 'คอมพิวเตอร์', serial: 'TB10-30458', warrantyEnds: '2027-11-05', status: 'ใช้งานอยู่', assignee: 'ธนากร ทองดี' },
  { code: 'A-3007', name: 'เครื่องสำรองไฟ 1500VA', category: 'อุปกรณ์สำนักงาน', serial: 'UP15-55217', warrantyEnds: '2027-02-18', status: 'สั่งซื้อแล้ว', assignee: '' },
];

const REPS: GridRep[] = [
  { name: 'สมชาย ใจดี', revenue: 1840000, deals: 14, target: 2000000, winRate: 42, score: 88 },
  { name: 'วิภา ศรีสุข', revenue: 1520000, deals: 11, target: 1800000, winRate: 38, score: 81 },
  { name: 'ธนากร ทองดี', revenue: 980000, deals: 9, target: 1500000, winRate: 31, score: 67 },
  { name: 'นภา รุ่งเรือง', revenue: 2260000, deals: 17, target: 2200000, winRate: 47, score: 93 },
  { name: 'กิตติ มีสุข', revenue: 610000, deals: 6, target: 1400000, winRate: 24, score: 52 },
  { name: 'ศิริพร แสงทอง', revenue: 1190000, deals: 10, target: 1600000, winRate: 35, score: 73 },
];

const ROLES: GridRole[] = [
  { id: 'admin', label: 'ผู้ดูแลระบบ' },
  { id: 'manager', label: 'ผู้จัดการ' },
  { id: 'staff', label: 'พนักงาน' },
  { id: 'viewer', label: 'ผู้ชม' },
];

const GROUPS: GridPermissionGroup[] = [
  {
    id: 'invoice',
    label: 'ใบแจ้งหนี้',
    items: [
      { id: 'view', label: 'ดูใบแจ้งหนี้', roles: ['admin', 'manager', 'staff', 'viewer'] },
      { id: 'create', label: 'สร้างใบแจ้งหนี้', roles: ['admin', 'manager', 'staff'] },
      { id: 'approve', label: 'อนุมัติใบแจ้งหนี้', roles: ['admin', 'manager'] },
      { id: 'delete', label: 'ลบใบแจ้งหนี้', roles: ['admin'] },
    ],
  },
  {
    id: 'asset',
    label: 'ทรัพย์สิน',
    items: [
      { id: 'view', label: 'ดูทะเบียนทรัพย์สิน', roles: ['admin', 'manager', 'staff', 'viewer'] },
      { id: 'edit', label: 'แก้ไขทรัพย์สิน', roles: ['admin', 'manager'] },
      { id: 'dispose', label: 'จำหน่ายทรัพย์สิน', roles: ['admin'] },
    ],
  },
  {
    id: 'user',
    label: 'ผู้ใช้งาน',
    items: [
      { id: 'invite', label: 'เชิญผู้ใช้งาน', roles: ['admin', 'manager'] },
      { id: 'role', label: 'เปลี่ยนบทบาท', roles: ['admin'] },
      { id: 'export', label: 'ส่งออกรายชื่อ', roles: ['admin', 'manager'] },
    ],
  },
];

@Component({
  selector: 'app-showcase-grid-blocks-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    GridLeadsComponent,
    GridTicketsComponent,
    GridInvoicesComponent,
    GridAssetsComponent,
    GridSalesPerformanceComponent,
    GridPermissionsComponent,
  ],
  template: `
    <div class="ui-stack gb-gallery">
      <p class="ui-lead">
        บล็อกตารางใน <code>shared/ui/grid-blocks</code> ใช้ <code>app-sf-grid</code> ทุกแบบ แถวไล่เข้าทีละแถว แถบความคืบหน้ายืดออก
        และตัวเลขนับขึ้นเมื่อบล็อกเลื่อนเข้าจอ การเคลื่อนไหวหยุดเองเมื่อผู้ใช้ลดการเคลื่อนไหว
      </p>

      @for (c of cases; track c.id) {
        <section class="gb-case" [attr.aria-labelledby]="'gb-' + c.id">
          <div class="gb-meta">
            <h3 class="gb-title" [id]="'gb-' + c.id">{{ c.title }}</h3>
            <p class="ui-header-sub">{{ c.description }}</p>
          </div>

          <div class="gb-demo">
            <!-- A block is drawn when it scrolls into view, so its row entrance and count-up are seen. -->
            @defer (on viewport) {
              @switch (c.id) {
                @case ('leads') {
                  <app-grid-leads
                    title="ลูกค้าเป้าหมาย"
                    subtitle="เลือกหลายแถวเพื่อทำพร้อมกัน"
                    [rows]="leads"
                    [bulkActions]="leadActions"
                    (bulk)="log(c.id, $event.action + ' › ' + $event.rows.length + ' แถว')"
                  />
                }
                @case ('tickets') {
                  <app-grid-tickets title="งานแจ้งซ่อม" subtitle="กรองตามสถานะ" [rows]="tickets" />
                }
                @case ('invoices') {
                  <app-grid-invoices
                    title="ใบแจ้งหนี้"
                    subtitle="ธันวาคม 2026"
                    [rows]="invoices"
                    (action)="log(c.id, $event.action + ' › ' + $event.code)"
                  />
                }
                @case ('assets') {
                  <app-grid-assets
                    title="ทรัพย์สินองค์กร"
                    subtitle="แก้ไขหรือลบจากท้ายแถว"
                    [rows]="assets"
                    (changed)="log(c.id, $event.kind + ' › ' + $event.asset.code)"
                  />
                }
                @case ('sales') {
                  <app-grid-sales-performance title="ผลงานทีมขาย" subtitle="เรียงตามยอดขาย" [rows]="reps" />
                }
                @case ('permissions') {
                  <app-grid-permissions
                    title="สิทธิ์ตามบทบาท"
                    subtitle="กดเพื่อให้หรือถอนสิทธิ์"
                    [groups]="groups"
                    [roles]="roles"
                    (permissionChange)="log(c.id, $event.roleId + ' › ' + $event.code + ' › ' + ($event.granted ? 'ให้สิทธิ์' : 'ถอนสิทธิ์'))"
                  />
                }
              }
            } @placeholder {
              <div class="gb-hold" [style.min-height.px]="c.hold"></div>
            }
          </div>

          <p class="gb-last" aria-live="polite">
            <span class="ui-eyebrow">เหตุการณ์ล่าสุด</span>
            {{ eventLog()[c.id] || 'ยังไม่มี' }}
          </p>
          <details class="gb-code">
            <summary>วิธีใช้</summary>
            <pre><code>{{ c.snippet }}</code></pre>
          </details>
        </section>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .gb-gallery { --ui-gap: var(--space-6); }
    .gb-case { display: grid; gap: var(--space-2); min-width: 0; }
    .gb-meta { display: grid; gap: var(--space-0-5); }
    .gb-title { margin: 0; font-size: var(--text-lg); }
    .gb-demo { min-width: 0; }
    .gb-last { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .gb-code summary { cursor: pointer; color: var(--muted); font-size: var(--text-sm); }
    .gb-code pre {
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
export class ShowcaseGridBlocksScreen {
  protected readonly cases = CASES;
  protected readonly leads = LEADS;
  protected readonly leadActions = LEAD_ACTIONS;
  protected readonly tickets = TICKETS;
  protected readonly invoices = INVOICES;
  protected readonly assets = ASSETS;
  protected readonly reps = REPS;
  protected readonly roles = ROLES;
  protected readonly groups = GROUPS;
  protected readonly eventLog = signal<Record<string, string>>({});

  protected log(caseId: string, text: string): void {
    this.eventLog.update((current) => ({ ...current, [caseId]: text }));
  }
}
