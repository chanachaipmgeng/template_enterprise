import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ConfirmService } from '../../../core/confirm.service';
import {
  ListCartComponent,
  ListChatsComponent,
  ListCountriesComponent,
  ListDirectMessagesComponent,
  ListFieldsReorderComponent,
  ListFilesComponent,
  ListInboxComponent,
  ListMessagesComponent,
  ListShortMessagesComponent,
  ListTasksCheckComponent,
  ListTasksIconsComponent,
  removeLine,
  type ListCartItem,
  type ListChat,
  type ListCountry,
  type ListDirectMessage,
  type ListField,
  type ListFile,
  type ListIconTask,
  type ListMail,
  type ListMessage,
  type ListShortMessage,
  type ListTask,
} from '../../../shared/ui';

interface ListCase {
  id: string;
  title: string;
  description: string;
  snippet: string;
}

const CASES: readonly ListCase[] = [
  {
    id: 'tasks-check',
    title: 'งานพร้อมช่องติ๊ก',
    description: 'ช่องติ๊กหน้าแถว ป้ายใหม่ วันครบกำหนด และอวาตาร์ผู้รับผิดชอบ แถวที่เลือกมีแถบสีด้านหน้าและพื้นอ่อน',
    snippet: `<app-list-tasks-check [items]="tasks" [(selectedIds)]="picked" />`,
  },
  {
    id: 'inbox',
    title: 'กล่องข้อความ',
    description: 'ช่องติ๊ก ดาว อวาตาร์ ผู้ส่ง เวลา หัวเรื่อง และตัวอย่างข้อความหนึ่งบรรทัด ข้อความที่ยังไม่อ่านเป็นตัวหนาพร้อมจุด เปิดข้อความแล้วถือว่าอ่านแล้ว',
    snippet: `<app-list-inbox [(items)]="mails" [(selectedIds)]="picked" (opened)="onOpen($event)" />`,
  },
  {
    id: 'direct-messages',
    title: 'ข้อความส่วนตัว',
    description: 'อวาตาร์ ชื่อ เวลา และข้อความ ใต้ข้อความมีปุ่มตอบกลับ ทำเครื่องหมายว่าอ่านแล้ว และเมนูตัวเลือกเพิ่มเติม',
    snippet: `<app-list-direct-messages [(items)]="dms" (replied)="reply($event)" (removed)="onRemoved($event)" />`,
  },
  {
    id: 'short-messages',
    title: 'ข้อความสั้น',
    description: 'อวาตาร์หรืออักษรย่อ ชื่อ ข้อความ เวลา และเมนูตัวเลือกเพิ่มเติมท้ายแถว',
    snippet: `<app-list-short-messages [items]="shorts" (picked)="onPick($event)" />`,
  },
  {
    id: 'messages',
    title: 'ข้อความไม่มีอวาตาร์',
    description: 'หัวข้อ เวลาแบบสัมพัทธ์ และคำอธิบายสองบรรทัด เหมาะกับประกาศหรือบันทึกระบบ',
    snippet: `<app-list-messages [items]="notes" (opened)="onOpen($event)" />`,
  },
  {
    id: 'chats',
    title: 'การสนทนา',
    description: 'ช่องค้นหา อวาตาร์ ชื่อ เวลา ข้อความล่าสุด และจำนวนที่ยังไม่อ่าน เปิดห้องแล้วจำนวนหายไป',
    snippet: `<app-list-chats [(items)]="chats" [(activeId)]="activeChat" />`,
  },
  {
    id: 'cart',
    title: 'ตะกร้าสินค้า',
    description: 'ภาพสินค้า ไซส์และผู้ขาย ปุ่มเพิ่มลดจำนวน (1 ถึง 99) ราคาพร้อมป้ายส่วนลด บันทึกไว้ แชร์ และลบ ท้ายรายการสรุปยอดรวม การลบถามยืนยันก่อน',
    snippet: `<app-list-cart [(items)]="cart" (removeRequested)="confirmRemove($event)" (shared)="onShare($event)" />`,
  },
  {
    id: 'countries',
    title: 'ประเทศและรหัสโทร',
    description: 'ช่องค้นหาเหนือรายการที่เลื่อนได้ ใช้รหัส ISO ในกรอบแทนธงเพื่อไม่ต้องโหลดรูปจากภายนอก',
    snippet: `<app-list-countries [items]="countries" [(selectedCode)]="country" />`,
  },
  {
    id: 'fields-reorder',
    title: 'จัดลำดับช่องข้อมูล',
    description: 'ลากแถวเพื่อสลับตำแหน่ง หรือโฟกัสที่จับแล้วกด Space เลื่อนด้วยลูกศรขึ้นลง กด Space อีกครั้งเพื่อวาง จอสัมผัสมีปุ่มเลื่อนขึ้นลงให้ และมีปุ่มเพิ่มช่องใหม่ท้ายรายการ',
    snippet: `<app-list-fields-reorder [(items)]="fields" (add)="addField()" />`,
  },
  {
    id: 'tasks-icons',
    title: 'งานพร้อมไอคอน',
    description: 'ไอคอนในกรอบสี ชื่องาน วันครบกำหนด และอวาตาร์ผู้รับผิดชอบทางขวา',
    snippet: `<app-list-tasks-icons [items]="iconTasks" (opened)="onOpen($event)" />`,
  },
  {
    id: 'files',
    title: 'ไดเรกทอรีไฟล์',
    description: 'ไอคอนตามชนิดไฟล์ ชื่อไฟล์ และเส้นทางโฟลเดอร์แบบ breadcrumb',
    snippet: `<app-list-files [items]="files" (opened)="onOpen($event)" />`,
  },
];

const COUNTRIES: readonly ListCountry[] = [
  { code: 'TH', name: 'ไทย', dial: '+66' },
  { code: 'LA', name: 'ลาว', dial: '+856' },
  { code: 'KH', name: 'กัมพูชา', dial: '+855' },
  { code: 'MM', name: 'เมียนมา', dial: '+95' },
  { code: 'MY', name: 'มาเลเซีย', dial: '+60' },
  { code: 'SG', name: 'สิงคโปร์', dial: '+65' },
  { code: 'VN', name: 'เวียดนาม', dial: '+84' },
  { code: 'ID', name: 'อินโดนีเซีย', dial: '+62' },
  { code: 'PH', name: 'ฟิลิปปินส์', dial: '+63' },
  { code: 'JP', name: 'ญี่ปุ่น', dial: '+81' },
  { code: 'KR', name: 'เกาหลีใต้', dial: '+82' },
  { code: 'CN', name: 'จีน', dial: '+86' },
  { code: 'IN', name: 'อินเดีย', dial: '+91' },
  { code: 'AU', name: 'ออสเตรเลีย', dial: '+61' },
  { code: 'GB', name: 'สหราชอาณาจักร', dial: '+44' },
  { code: 'DE', name: 'เยอรมนี', dial: '+49' },
  { code: 'FR', name: 'ฝรั่งเศส', dial: '+33' },
  { code: 'US', name: 'สหรัฐอเมริกา', dial: '+1' },
];

@Component({
  selector: 'app-showcase-list-blocks-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ListTasksCheckComponent,
    ListInboxComponent,
    ListDirectMessagesComponent,
    ListShortMessagesComponent,
    ListMessagesComponent,
    ListChatsComponent,
    ListCartComponent,
    ListCountriesComponent,
    ListFieldsReorderComponent,
    ListTasksIconsComponent,
    ListFilesComponent,
  ],
  template: `
    <div class="ui-stack lb-gallery">
      <p class="ui-lead">
        บล็อกรายการใน <code>shared/ui/list</code> มี 11 แบบ ประกอบจากกรอบรายการ <code>app-list</code> แถว <code>app-list-row</code> และชิ้นส่วนเล็กอย่างช่องติ๊ก ปุ่มไอคอน และเมนู
        สถานะไม่ใช้สีอย่างเดียว แถวที่เลือกมีแถบหน้าแถว ข้อความที่ยังไม่อ่านเป็นตัวหนาพร้อมจุด และทุกปุ่มมีชื่อให้โปรแกรมอ่านหน้าจอ
      </p>

      @for (c of cases; track c.id) {
        <section class="lb-case" [attr.aria-labelledby]="'lb-' + c.id">
          <div class="lb-meta">
            <h3 class="lb-title" [id]="'lb-' + c.id">{{ c.title }}</h3>
            <p class="ui-header-sub">{{ c.description }}</p>
          </div>

          <div class="lb-demo">
            <!-- Rows rise in when the block scrolls into view. -->
            @defer (on viewport) {
              @switch (c.id) {
                @case ('tasks-check') {
                  <app-list-tasks-check [items]="tasks" [selectedIds]="pickedTasks()" (selectedIdsChange)="onPickedTasks($event)" />
                }
                @case ('inbox') {
                  <app-list-inbox [(items)]="mails" [(selectedIds)]="pickedMails" (opened)="log('inbox', 'เปิด: ' + $event.subject)" />
                }
                @case ('direct-messages') {
                  <app-list-direct-messages
                    [(items)]="dms"
                    (replied)="log('direct-messages', 'ตอบกลับ ' + $event.name)"
                    (removed)="log('direct-messages', 'ลบข้อความของ ' + $event.name)"
                  />
                }
                @case ('short-messages') {
                  <app-list-short-messages [items]="shorts" (picked)="log('short-messages', $event.action + ' › ' + $event.message.name)" />
                }
                @case ('messages') {
                  <app-list-messages [items]="notes" (opened)="log('messages', 'เปิด: ' + $event.title)" />
                }
                @case ('chats') {
                  <app-list-chats [(items)]="chats" [activeId]="activeChat()" (activeIdChange)="onChat($event)" />
                }
                @case ('cart') {
                  <app-list-cart
                    [(items)]="cart"
                    (removeRequested)="confirmRemove($event)"
                    (shared)="log('cart', 'แชร์: ' + $event.name)"
                  />
                }
                @case ('countries') {
                  <app-list-countries [items]="countries" [selectedCode]="country()" (selectedCodeChange)="onCountry($event)" />
                }
                @case ('fields-reorder') {
                  <app-list-fields-reorder [items]="fields()" (itemsChange)="onFields($event)" (add)="addField()" />
                }
                @case ('tasks-icons') {
                  <app-list-tasks-icons [items]="iconTasks" (opened)="log('tasks-icons', 'เปิด: ' + $event.title)" />
                }
                @case ('files') {
                  <app-list-files [items]="files" (opened)="log('files', 'เปิด: ' + $event.name)" />
                }
              }
            } @placeholder {
              <div class="lb-hold"></div>
            }
          </div>

          <p class="lb-last" aria-live="polite">
            <span class="ui-eyebrow">เหตุการณ์ล่าสุด</span>
            {{ events()[c.id] || 'ยังไม่มี' }}
          </p>
          <details class="lb-code">
            <summary>วิธีใช้</summary>
            <pre class="ui-code"><code>{{ c.snippet }}</code></pre>
          </details>
        </section>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .lb-gallery { --ui-gap: var(--space-6); }
    .lb-case { display: grid; gap: var(--space-2); min-width: 0; }
    .lb-meta { display: grid; gap: var(--space-0-5); }
    .lb-title { margin: 0; font-size: var(--text-lg); }
    .lb-demo { min-width: 0; max-width: 720px; }
    .lb-hold { min-height: 180px; }
    .lb-last { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .lb-code summary { cursor: pointer; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class ShowcaseListBlocksScreen {
  private readonly confirm = inject(ConfirmService);

  protected readonly cases = CASES;
  protected readonly events = signal<Record<string, string>>({});
  protected readonly pickedTasks = signal<readonly string[]>([]);
  protected readonly pickedMails = signal<readonly string[]>([]);

  protected readonly tasks: readonly ListTask[] = [
    { id: 't1', title: 'ตรวจใบสมัครงานรอบสอง', description: 'คัดผู้สมัครฝ่ายบัญชี 12 คน ส่งรายชื่อให้หัวหน้าทีมภายในวันศุกร์', due: '12 ม.ค.', assignee: 'สมชาย ใจดี', isNew: true },
    { id: 't2', title: 'อนุมัติใบลาพักร้อนเดือนมกราคม', description: 'มีคำขอรออยู่ 7 รายการ', due: '14 ม.ค.', assignee: 'วิภา รักงาน' },
    { id: 't3', title: 'จัดตารางปฐมนิเทศพนักงานใหม่', description: 'ประสานห้องประชุมและวิทยากรสามท่าน', due: '20 ม.ค.', assignee: 'นภา ศรีสุข', isNew: true },
    { id: 't4', title: 'สรุปค่าล่วงเวลาประจำเดือน', due: '25 ม.ค.', assignee: 'ปกรณ์ แก้วมณี' },
  ];

  protected readonly mails = signal<readonly ListMail[]>([
    { id: 'm1', from: 'สมชาย ใจดี', subject: 'ขออนุมัติงบอบรมไตรมาสแรก', preview: 'รบกวนตรวจสอบเอกสารแนบและส่งกลับภายในวันพุธ', time: '09:41' },
    { id: 'm2', from: 'วิภา รักงาน', subject: 'สรุปประชุมทีมประจำสัปดาห์', preview: 'ตามที่ตกลงกันไว้ มีสามหัวข้อที่ต้องติดตามต่อ', time: '08:15', read: true, starred: true },
    { id: 'm3', from: 'ฝ่ายบุคคล', subject: 'ประกาศวันหยุดชดเชย', preview: 'บริษัทประกาศวันหยุดชดเชยสองวัน รายละเอียดอยู่ในเอกสารแนบ', time: 'เมื่อวาน' },
    { id: 'm4', from: 'นภา ศรีสุข', subject: 'ผลประเมินทดลองงาน', preview: 'ส่งผลประเมินของพนักงานสามคนมาให้พิจารณา', time: 'เมื่อวาน', read: true },
  ]);

  protected readonly dms = signal<readonly ListDirectMessage[]>([
    { id: 'd1', name: 'ปกรณ์ แก้วมณี', time: '10:24', text: 'ขอบคุณที่ช่วยดูเรื่องใบลาให้ครับ พรุ่งนี้ผมส่งเอกสารตัวจริงไปให้' },
    { id: 'd2', name: 'วิภา รักงาน', time: '09:02', text: 'พรุ่งนี้ประชุมเวลาเดิมนะคะ อย่าลืมเตรียมสรุปตัวเลขด้วย', read: true },
    { id: 'd3', name: 'สมชาย ใจดี', time: 'เมื่อวาน', text: 'ได้ตัวเลขล่าสุดแล้ว เดี๋ยวส่งให้ทางอีเมล' },
  ]);

  protected readonly shorts: readonly ListShortMessage[] = [
    { id: 's1', name: 'นภา ศรีสุข', text: 'ถึงออฟฟิศแล้วนะคะ', time: '08:02' },
    { id: 's2', name: 'ปกรณ์ แก้วมณี', text: 'เอกสารอยู่บนโต๊ะแล้วครับ', time: '08:20' },
    { id: 's3', name: 'วิภา รักงาน', text: 'รับทราบค่ะ เดี๋ยวตามไปห้องประชุม', time: '08:31' },
  ];

  protected readonly notes: readonly ListMessage[] = [
    { id: 'n1', title: 'ปิดปรับปรุงระบบคืนวันเสาร์', text: 'ระบบเงินเดือนจะไม่พร้อมใช้งานตั้งแต่ 22:00 ถึง 02:00 กรุณาบันทึกงานให้เรียบร้อยก่อนเวลานี้', at: new Date(Date.now() - 2 * 3_600_000).toISOString(), read: false },
    { id: 'n2', title: 'เพิ่มรายงานสรุปการลา', text: 'ดูได้จากเมนูรายงานของหัวหน้างานตั้งแต่วันนี้', at: new Date(Date.now() - 26 * 3_600_000).toISOString(), read: true },
    { id: 'n3', title: 'ปรับสิทธิ์ผู้ใช้ใหม่', text: 'บทบาทผู้ดูแลมีสิทธิ์ส่งออกข้อมูลเพิ่มขึ้น', at: new Date(Date.now() - 4 * 86_400_000).toISOString(), read: true },
  ];

  protected readonly chats = signal<readonly ListChat[]>([
    { id: 'c1', name: 'ทีมบัญชี', last: 'ปกรณ์: ปิดงบเรียบร้อยแล้ว', time: '10:24', unread: 3 },
    { id: 'c2', name: 'วิภา รักงาน', last: 'ส่งไฟล์ให้แล้วนะคะ', time: '09:50', unread: 1 },
    { id: 'c3', name: 'สมชาย ใจดี', last: 'โอเคครับ นัดสามโมงเย็น', time: '09:12' },
    { id: 'c4', name: 'ฝ่ายบุคคล', last: 'แจ้งตารางปฐมนิเทศแล้ว', time: 'เมื่อวาน', unread: 12 },
  ]);
  protected readonly activeChat = signal<string | null>(null);

  protected readonly cart = signal<readonly ListCartItem[]>([
    { id: 'p1', name: 'เสื้อโปโลทีมงาน', detail: 'ไซส์ M · สีกรมท่า', seller: 'ร้านชุดยูนิฟอร์ม', price: 350, qty: 2, discount: 10, tone: 'primary' },
    { id: 'p2', name: 'กระติกน้ำสแตนเลส', detail: '500 มล. · สีเงิน', seller: 'Office Mart', price: 290, qty: 1, tone: 'teal' },
    { id: 'p3', name: 'สมุดบันทึกปกแข็ง', detail: 'A5 · เส้นบรรทัด', seller: 'Office Mart', price: 120, qty: 3, discount: 5, tone: 'amber' },
  ]);

  protected readonly countries = COUNTRIES;
  protected readonly country = signal<string | null>('TH');

  protected readonly fields = signal<readonly ListField[]>([
    { id: 'f1', label: 'ชื่อ-นามสกุล', kind: 'ข้อความ' },
    { id: 'f2', label: 'เบอร์โทรศัพท์', kind: 'เบอร์โทร' },
    { id: 'f3', label: 'แผนก', kind: 'รายการเลือก' },
    { id: 'f4', label: 'วันที่เริ่มงาน', kind: 'วันที่' },
    { id: 'f5', label: 'หมายเหตุ', kind: 'ข้อความหลายบรรทัด' },
  ]);
  private fieldSeq = 0;

  protected readonly iconTasks: readonly ListIconTask[] = [
    { id: 'i1', title: 'ตอบอีเมลลูกค้าที่ค้างอยู่', due: 'ครบกำหนด 12 ม.ค.', assignee: 'นภา ศรีสุข', glyph: 'mail', tone: 'primary' },
    { id: 'i2', title: 'นัดประชุมทบทวนไตรมาส', due: 'ครบกำหนด 15 ม.ค.', assignee: 'สมชาย ใจดี', glyph: 'calendar', tone: 'violet' },
    { id: 'i3', title: 'เตรียมสไลด์นำเสนอผู้บริหาร', due: 'ครบกำหนด 18 ม.ค.', assignee: 'วิภา รักงาน', glyph: 'slides', tone: 'amber' },
    { id: 'i4', title: 'ตรวจแบบฟอร์มสวัสดิการ', due: 'ครบกำหนด 22 ม.ค.', glyph: 'form', tone: 'good' },
  ];

  protected readonly files: readonly ListFile[] = [
    { id: 'x1', name: 'สัญญาจ้างพนักงานใหม่.docx', kind: 'doc', path: ['เอกสาร', 'บุคคล', 'สัญญา'] },
    { id: 'x2', name: 'งบประมาณปี 2569.xlsx', kind: 'sheet', path: ['การเงิน', 'งบประมาณ'] },
    { id: 'x3', name: 'สไลด์ปฐมนิเทศ.pptx', kind: 'slides', path: ['เอกสาร', 'อบรม'] },
    { id: 'x4', name: 'บันทึกประชุม.txt', kind: 'text', path: ['เอกสาร', 'ประชุม'] },
    { id: 'x5', name: 'แบบประเมินผล', kind: 'folder', path: ['บุคคล'] },
  ];

  protected log(caseId: string, text: string): void {
    this.events.update((current) => ({ ...current, [caseId]: text }));
  }

  protected onPickedTasks(ids: readonly string[]): void {
    this.pickedTasks.set(ids);
    this.log('tasks-check', `เลือกแล้ว ${ids.length} รายการ`);
  }

  protected onChat(id: string | null): void {
    this.activeChat.set(id);
    this.log('chats', `เปิดห้อง: ${this.chats().find((chat) => chat.id === id)?.name ?? '-'}`);
  }

  protected onCountry(code: string | null): void {
    this.country.set(code);
    this.log('countries', `เลือก: ${COUNTRIES.find((c) => c.code === code)?.name ?? '-'}`);
  }

  protected onFields(next: readonly ListField[]): void {
    this.fields.set(next);
    this.log('fields-reorder', `ลำดับใหม่: ${next.map((field) => field.label).join(' › ')}`);
  }

  protected addField(): void {
    this.fieldSeq += 1;
    const field: ListField = { id: `new-${this.fieldSeq}`, label: `ช่องใหม่ ${this.fieldSeq}`, kind: 'ข้อความ' };
    this.fields.update((list) => [...list, field]);
    this.log('fields-reorder', `เพิ่ม: ${field.label}`);
  }

  protected async confirmRemove(item: ListCartItem): Promise<void> {
    const ok = await this.confirm.ask({ message: `ลบ "${item.name}" ออกจากตะกร้า?`, confirmLabel: 'ลบ' });
    if (!ok) return;
    this.cart.update((list) => removeLine(list, item.id));
    this.log('cart', `ลบ: ${item.name}`);
  }
}
