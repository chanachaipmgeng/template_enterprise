import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ConfirmService } from '../../../core/confirm.service';
import {
  TileBusesComponent,
  TileJobsComponent,
  TileProductsComponent,
  TileTicketsComponent,
  TileTransactionsComponent,
  type TileBus,
  type TileJob,
  type TileProduct,
  type TileTicket,
  type TileTransaction,
} from '../../../shared/ui';

interface TileCase {
  id: string;
  title: string;
  description: string;
  snippet: string;
}

const CASES: readonly TileCase[] = [
  {
    id: 'tickets',
    title: 'ตั๋วงาน',
    description:
      'ช่องติ๊กหน้าแถวสำหรับทำพร้อมกันหลายใบ ชื่อเรื่อง จำนวนความคิดเห็น และเมนู ท้ายตั๋วแก้หมวดหมู่ ผู้รับผิดชอบ ความสำคัญ วันครบกำหนด และสถานะได้ทันที ตั๋วที่ปิดแล้วซ่อนไว้จนกว่าจะเปิดสวิตช์',
    snippet: `<app-tile-tickets [(items)]="tickets" [(selectedIds)]="picked" [categories]="cats" [assignees]="people" (create)="onCreate()" (removeRequested)="confirmRemove($event)" />`,
  },
  {
    id: 'products',
    title: 'สินค้า',
    description:
      'ไทล์สินค้าเรียงเป็นตาราง มีราคา ราคาเดิมและป้ายส่วนลด จำนวนที่ซื้อ ปุ่มใส่ตะกร้า และปุ่มรายการโปรด กรองด้วยค้นหา หมวดหมู่ และสวิตช์เฉพาะสินค้าลดราคา',
    snippet: `<app-tile-products [(items)]="products" symbol="฿" (added)="onAdd($event)" />`,
  },
  {
    id: 'transactions',
    title: 'ธุรกรรม',
    description:
      'รายการเงินเข้าออกพร้อมป้ายสถานะที่เป็นตัวอักษร ยอดเงิน รหัสอ้างอิง ประเภทการชำระ และหมวดหมู่ กรองเฉพาะรายการรอดำเนินการหรือตามช่วงเวลา ใต้รายการมียอดรวมที่ไม่นับรายการไม่สำเร็จ',
    snippet: `<app-tile-transactions [(items)]="txs" [crumbs]="crumbs" symbol="฿" (add)="onAddTx()" (opened)="onOpenTx($event)" />`,
  },
  {
    id: 'buses',
    title: 'จองรถโดยสาร',
    description: 'ชื่อผู้ให้บริการ ประเภทรถ ดาวคะแนนแบบอ่านอย่างเดียว เวลาออกและถึง ระยะเวลา ที่นั่งว่าง ราคาเริ่มต้น และปุ่มดูที่นั่ง',
    snippet: `<app-tile-buses [items]="buses" symbol="฿" (seatsRequested)="onSeats($event)" />`,
  },
  {
    id: 'jobs',
    title: 'ค้นหางาน',
    description:
      'ไทล์ตำแหน่งงานในตาราง มีเงินเดือน สถานที่ ผู้สมัคร ปุ่มสมัคร บันทึก และชื่นชอบ ค้นหาหรือเลือกเฉพาะงานระยะไกลได้ และกดโหลดเพิ่มเพื่อแสดงทีละสามตำแหน่ง',
    snippet: `<app-tile-jobs [(items)]="jobs" [pageSize]="3" (applied)="onApply($event)" />`,
  },
];

const daysAgo = (days: number): string => new Date(Date.now() - days * 86_400_000).toISOString();

@Component({
  selector: 'app-showcase-tile-blocks-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TileTicketsComponent, TileProductsComponent, TileTransactionsComponent, TileBusesComponent, TileJobsComponent],
  template: `
    <div class="ui-stack tv-gallery">
      <p class="ui-lead">
        บล็อกไทล์ใน <code>shared/ui/tile</code> มี 5 แบบ ประกอบจากไทล์กระจก <code>app-tile</code> ตารางไทล์ <code>app-tile-grid</code> แถบเครื่องมือ และตัวเลือกขนาดเล็ก
        สถานะและความสำคัญมีตัวอักษรกำกับเสมอ ไทล์ที่เลือกมีแถบหน้าไทล์ และไม่ใช้รูปจากภายนอก
      </p>

      @for (c of cases; track c.id) {
        <section class="tv-case" [attr.aria-labelledby]="'tv-' + c.id">
          <div class="tv-meta">
            <h3 class="tv-title" [id]="'tv-' + c.id">{{ c.title }}</h3>
            <p class="ui-header-sub">{{ c.description }}</p>
          </div>

          <div class="tv-demo">
            <!-- Tiles rise in when the block scrolls into view. -->
            @defer (on viewport) {
              @switch (c.id) {
                @case ('tickets') {
                  <app-tile-tickets
                    [(items)]="tickets"
                    [(selectedIds)]="pickedTickets"
                    [categories]="categories"
                    [assignees]="people"
                    (create)="log('tickets', 'กดสร้างตั๋ว')"
                    (removeRequested)="confirmTicket($event)"
                  />
                }
                @case ('products') {
                  <app-tile-products
                    [(items)]="products"
                    symbol="฿"
                    (added)="log('products', 'ใส่ตะกร้า: ' + $event.product.name + ' x' + $event.qty)"
                  />
                }
                @case ('transactions') {
                  <app-tile-transactions
                    [(items)]="transactions"
                    [crumbs]="crumbs"
                    symbol="฿"
                    (add)="log('transactions', 'กดเพิ่มรายการ')"
                    (opened)="log('transactions', 'เปิด: ' + $event.ref)"
                    (removeRequested)="confirmTx($event)"
                  />
                }
                @case ('buses') {
                  <app-tile-buses
                    [items]="buses"
                    symbol="฿"
                    (seatsRequested)="log('buses', 'ดูที่นั่ง: ' + $event.company)"
                    (filterRequested)="log('buses', 'กดตัวกรอง')"
                  />
                }
                @case ('jobs') {
                  <app-tile-jobs [(items)]="jobs" [pageSize]="3" (applied)="log('jobs', 'สมัครแล้ว: ' + $event.title)" />
                }
              }
            } @placeholder {
              <div class="tv-hold"></div>
            }
          </div>

          <p class="tv-last" aria-live="polite">
            <span class="ui-eyebrow">เหตุการณ์ล่าสุด</span>
            {{ events()[c.id] || 'ยังไม่มี' }}
          </p>
          <details class="tv-code">
            <summary>วิธีใช้</summary>
            <pre class="ui-code"><code>{{ c.snippet }}</code></pre>
          </details>
        </section>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .tv-gallery { --ui-gap: var(--space-6); }
    .tv-case { display: grid; gap: var(--space-2); min-width: 0; }
    .tv-meta { display: grid; gap: var(--space-0-5); }
    .tv-title { margin: 0; font-size: var(--text-lg); }
    .tv-demo { min-width: 0; }
    .tv-hold { min-height: 220px; }
    .tv-last { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .tv-code summary { cursor: pointer; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class ShowcaseTileBlocksScreen {
  private readonly confirm = inject(ConfirmService);

  protected readonly cases = CASES;
  protected readonly events = signal<Record<string, string>>({});

  protected readonly categories = ['พัฒนาระบบ', 'การตลาด', 'ออกแบบ UX/UI', 'ความปลอดภัย'];
  protected readonly people = ['สมชาย ใจดี', 'วิภา รักงาน', 'นภา ศรีสุข', 'ปกรณ์ แก้วมณี'];
  protected readonly pickedTickets = signal<readonly string[]>([]);
  protected readonly tickets = signal<readonly TileTicket[]>([
    { id: 'k1', code: '#98724', title: 'ปรับปรุงการเชื่อมต่อระบบชำระเงิน', category: 'พัฒนาระบบ', requester: 'เอ็มม่า ทอมป์สัน', assignee: 'สมชาย ใจดี', age: '3 ชั่วโมงก่อน', comments: 0, priority: 'high', due: '2027-01-15', status: 'open' },
    { id: 'k2', code: '#98725', title: 'สร้างชุดอีเมลต้อนรับผู้ใช้ใหม่', category: 'การตลาด', requester: 'โซฟี มาร์ติน', assignee: 'วิภา รักงาน', age: '5 ชั่วโมงก่อน', comments: 5, priority: 'medium', due: '2027-01-30', status: 'in-progress' },
    { id: 'k3', code: '#98726', title: 'แก้หน้าจอให้รองรับมือถือ', category: 'ออกแบบ UX/UI', requester: 'เดวิด ลี', assignee: 'นภา ศรีสุข', age: '1 วันก่อน', comments: 2, priority: 'high', due: '2027-01-10', status: 'open' },
    { id: 'k4', code: '#98727', title: 'เพิ่มการยืนยันตัวตนสองชั้น', category: 'ความปลอดภัย', requester: 'โรเบิร์ต บราวน์', assignee: 'ปกรณ์ แก้วมณี', age: '2 วันก่อน', comments: 7, priority: 'low', due: '2027-01-05', status: 'closed' },
  ]);

  protected readonly products = signal<readonly TileProduct[]>([
    { id: 'g1', name: 'โทรศัพท์สมาร์ทโฟนรุ่นท็อป 256GB สีม่วง', sold: '5,000+', available: true, freeDelivery: true, price: 1099, listPrice: 1199, category: 'โทรศัพท์', qty: 1, tone: 'violet' },
    { id: 'g2', name: 'แท็บเล็ต 10.9 นิ้ว Wi-Fi 64GB สีเทา', sold: '3,000+', available: true, freeDelivery: true, price: 559, listPrice: 599, category: 'แท็บเล็ต', qty: 1, tone: 'cyan' },
    { id: 'g3', name: 'โน้ตบุ๊กบางเบา จอ 13.6 นิ้ว RAM 8GB', sold: '2,000+', available: true, price: 1049, listPrice: 1199, category: 'โน้ตบุ๊ก', qty: 1, tone: 'primary' },
    { id: 'g4', name: 'หูฟังไร้สายตัดเสียงรบกวน', sold: '800+', available: false, freeDelivery: true, price: 249, category: 'อุปกรณ์เสริม', qty: 1, tone: 'amber' },
    { id: 'g5', name: 'เคสกันกระแทก', available: true, price: 19, category: 'อุปกรณ์เสริม', qty: 2, tone: 'teal' },
  ]);

  protected readonly crumbs = [{ label: 'แดชบอร์ด', route: '/home' }, { label: 'ธุรกรรม' }];
  protected readonly transactions = signal<readonly TileTransaction[]>([
    { id: 'x1', title: 'ค่าบริการบริหารโครงการ', party: 'บริษัท ซิสโก้ โซลูชันส์', status: 'completed', amount: 25000, ref: 'TXN000245', type: 'โอนผ่านธนาคาร', category: 'ที่ปรึกษา', at: daysAgo(1) },
    { id: 'x2', title: 'ชำระล่วงหน้าสัญญาไตรมาสที่ 3', party: 'คุณจอห์น คริส', status: 'completed', amount: 100000, ref: 'TXN000246', type: 'เงินฝาก', category: 'รายได้', at: daysAgo(3) },
    { id: 'x3', title: 'ซื้ออุปกรณ์สำนักงานใหม่', party: 'ออฟฟิศ ซัพพลาย', status: 'completed', amount: 7500, ref: 'TXN000247', type: 'บัตรเครดิต', category: 'วัสดุ', at: daysAgo(12) },
    { id: 'x4', title: 'ชำระใบแจ้งหนี้ #9876', party: 'เดลต้า ซัพพลายเออร์', status: 'pending', amount: 15000, ref: 'TXN000248', type: 'โอนอัตโนมัติ', category: 'วัสดุ', at: daysAgo(2) },
    { id: 'x5', title: 'ค่าสมาชิกซอฟต์แวร์รายปี', party: 'คลาวด์ เวิร์คส์', status: 'failed', amount: 4200, ref: 'TXN000249', type: 'บัตรเครดิต', category: 'ซอฟต์แวร์', at: daysAgo(5) },
  ]);

  protected readonly buses: readonly TileBus[] = [
    { id: 'b1', company: 'สกายไลน์ ทราเวลส์', kind: 'ปรับอากาศ ที่นั่ง / เตียงนอน (2+1)', rating: 3, reviews: 4532, freeChange: true, depart: '23:30', arrive: '07:00', duration: '07:30 ชม.', seats: 33, price: 34 },
    { id: 'b2', company: 'เดลต้า ทราเวลส์', kind: 'ปรับอากาศ ที่นั่ง', rating: 3, reviews: 123, freeChange: true, depart: '20:30', arrive: '03:30', duration: '07:00 ชม.', seats: 20, price: 45 },
    { id: 'b3', company: 'นาโอกะ ทราเวลส์', kind: 'ปรับอากาศ ที่นั่ง', rating: 4, reviews: 2344, depart: '19:00', arrive: '03:00', duration: '08:00 ชม.', seats: 18, price: 33 },
    { id: 'b4', company: 'อิกลู ทราเวลส์', kind: 'ปรับอากาศ ที่นั่ง', rating: 4.5, reviews: 23542, freeChange: true, depart: '18:00', arrive: '02:00', duration: '08:00 ชม.', seats: 20, price: 30 },
  ];

  protected readonly jobs = signal<readonly TileJob[]>([
    { id: 'j1', title: 'วิศวกรออกแบบอิเล็กทรอนิกส์กำลัง (ระดับเริ่มต้น)', company: 'โนเกีย โซลูชันส์', reviews: 343, experience: '0-2 ปี', salary: '300,000-450,000 บาท/ปี', location: 'กรุงเทพฯ', remote: true, posted: '2 วันก่อน', openings: 1, applicants: 927 },
    { id: 'j2', title: 'นักพัฒนา Salesforce (สัมภาษณ์ทันที)', company: 'เดลต้า โซลูชันส์', reviews: 4567, experience: '0-5 ปี', salary: '250,000-400,000 บาท/ปี', location: 'เชียงใหม่', posted: '4 วันก่อน', openings: 1, applicants: 234 },
    { id: 'j3', title: 'นักพัฒนา Salesforce อาวุโส', company: 'ซิสโก้ โซลูชันส์', reviews: 4567, experience: '2-5 ปี', salary: '400,000-650,000 บาท/ปี', location: 'ภูเก็ต', remote: true, posted: '8 วันก่อน', openings: 1, applicants: 12 },
    { id: 'j4', title: 'นักวิเคราะห์ข้อมูลธุรกิจ', company: 'อินไซต์ ลาบ', reviews: 210, experience: '1-3 ปี', salary: '280,000-420,000 บาท/ปี', location: 'กรุงเทพฯ', posted: '9 วันก่อน', openings: 2, applicants: 58 },
    { id: 'j5', title: 'ผู้จัดการผลิตภัณฑ์ดิจิทัล', company: 'ไลท์เฮาส์', reviews: 98, experience: '5-8 ปี', salary: '700,000-1,000,000 บาท/ปี', location: 'กรุงเทพฯ', remote: true, posted: '10 วันก่อน', openings: 1, applicants: 143 },
  ]);

  protected log(caseId: string, text: string): void {
    this.events.update((current) => ({ ...current, [caseId]: text }));
  }

  protected async confirmTicket(ticket: TileTicket): Promise<void> {
    const ok = await this.confirm.ask({ message: `ลบตั๋ว ${ticket.code}?`, confirmLabel: 'ลบ' });
    if (!ok) return;
    this.tickets.update((list) => list.filter((row) => row.id !== ticket.id));
    this.pickedTickets.update((ids) => ids.filter((id) => id !== ticket.id));
    this.log('tickets', `ลบ: ${ticket.title}`);
  }

  protected async confirmTx(row: TileTransaction): Promise<void> {
    const ok = await this.confirm.ask({ message: `ลบรายการ ${row.ref}?`, confirmLabel: 'ลบ' });
    if (!ok) return;
    this.transactions.update((list) => list.filter((item) => item.id !== row.id));
    this.log('transactions', `ลบ: ${row.ref}`);
  }
}
