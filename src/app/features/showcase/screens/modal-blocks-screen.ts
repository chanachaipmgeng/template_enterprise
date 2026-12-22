import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ShellNotice } from '../../../core/shell-notice';
import { SfButtonComponent } from '../../../shared/sf/sf-button/sf-button';
import {
  ModalAccountComponent,
  ModalContactComponent,
  ModalExperienceComponent,
  ModalFeatureTrackComponent,
  ModalFeedbackComponent,
  ModalManageAccessComponent,
  ModalPersonalComponent,
  ModalSettingsTabsComponent,
  ModalTeamMemberComponent,
  ModalTicketComponent,
  ModalTransactionsComponent,
} from '../../../shared/ui';

interface ModalCase {
  id: string;
  title: string;
  description: string;
  snippet: string;
}

const CASES: readonly ModalCase[] = [
  {
    id: 'contact',
    title: 'ฟอร์มสองคอลัมน์',
    description: 'ข้อมูลติดต่อ: รูปโปรไฟล์ ชื่อ อีเมล บริษัท ตัวเลือก วันที่ แท็ก และความยินยอม จอแคบจะพับเป็นคอลัมน์เดียว',
    snippet: `<app-modal-contact [(open)]="open" (saved)="onSaved($event)" />`,
  },
  {
    id: 'personal',
    title: 'ฟอร์มคอลัมน์เดียว',
    description: 'ข้อมูลส่วนตัวในกล่องแคบ ตรวจเบอร์โทรและเลขบัตรด้วย thai-validators หลังกดบันทึก ถ้าผิดกล่องจะสั่นและโฟกัสช่องแรกที่ผิด',
    snippet: `<app-modal-personal [(open)]="open" (saved)="onSaved($event)" />`,
  },
  {
    id: 'team',
    title: 'อะคอร์เดียน',
    description: 'เพิ่มสมาชิกทีมเป็น 4 ส่วนที่พับเก็บได้ เปิดทีละส่วนด้วยแอนิเมชันความสูง ส่วนที่กรอกครบมีเครื่องหมายถูก',
    snippet: `<app-modal-team-member [(open)]="open" (saved)="onSaved($event)" />`,
  },
  {
    id: 'access',
    title: 'รายการเลือกพร้อมค้นหา',
    description: 'จัดการสิทธิ์: ค้นหา เลือกทั้งหมดแบบมีสถานะขีด ป้ายสถานะมีคำกำกับ และเลือกบทบาทรายคน หมายเหตุบันทึกการตรวจสอบอยู่ท้ายกล่อง',
    snippet: `<app-modal-manage-access [(open)]="open" (saved)="onSaved($event)" />`,
  },
  {
    id: 'experience',
    title: 'สองคอลัมน์พร้อมช่วงวันที่',
    description: 'ประสบการณ์ทำงาน ติ๊ก "ทำงานที่นี่อยู่" แล้วช่องวันที่สิ้นสุดจะปิดและล้างค่า วันที่สิ้นสุดก่อนวันเริ่มไม่ผ่าน',
    snippet: `<app-modal-experience [(open)]="open" (saved)="onSaved($event)" />`,
  },
  {
    id: 'transactions',
    title: 'ตารางข้อมูลและส่งออก',
    description: 'รายละเอียดธุรกรรมในกล่องกว้าง ตาราง app-sf-grid ยอดรวมที่นับขึ้น และส่งออก CSV แบบ UTF-8 BOM ตามคอลัมน์ที่เลือก',
    snippet: `<app-modal-transactions [(open)]="open" (exported)="onExported($event)" />`,
  },
  {
    id: 'track',
    title: 'หัวข้อกลุ่มพร้อมแถวป้ายซ้าย',
    description: 'ติดตามฟีเจอร์ใหม่ แบ่งเป็นกลุ่ม แต่ละแถวมีป้ายชื่อทางซ้าย เพิ่มและลบเงื่อนไขกลุ่มผู้ใช้ได้โดยแถวเลื่อนเข้าและออก',
    snippet: `<app-modal-feature-track [(open)]="open" (saved)="onSaved($event)" />`,
  },
  {
    id: 'tabs',
    title: 'แท็บการตั้งค่า',
    description: 'การตั้งค่าของฉัน 5 แท็บบน app-sf-tabs ค่าที่แก้ในแต่ละแท็บอยู่ครบเมื่อสลับ และบันทึกครั้งเดียว',
    snippet: `<app-modal-settings-tabs [(open)]="open" (saved)="onSaved($event)" />`,
  },
  {
    id: 'ticket',
    title: 'ตั๋วพร้อมตัวแก้ไขข้อความ',
    description: 'สร้างตั๋วแจ้งปัญหา รายละเอียดใช้ตัวแก้ไขข้อความ ตัวนับ 0 / 500 ตามตัวอักษรที่มองเห็นและเปลี่ยนเป็นสีแดงเมื่อเกิน',
    snippet: `<app-modal-ticket [(open)]="open" (saved)="onSaved($event)" />`,
  },
  {
    id: 'account',
    title: 'แถบข้างและบัญชีของฉัน',
    description: 'ตั้งค่าบัญชีของผู้ที่ลงชื่อเข้าใช้ เชื่อมกับบริการจริง: เปลี่ยนชื่อ โหมดมืด ภาษา ความหนาแน่น โมชัน การแจ้งเตือน ล็อกและออกจากระบบ ใช้จริงจากเมนูผู้ใช้ที่ท้ายแถบข้าง',
    snippet: `<app-modal-account [(open)]="open" (lockRequested)="lock()" (signOutRequested)="signOut()" />`,
  },
  {
    id: 'feedback',
    title: 'ความคิดเห็นพร้อมคะแนน',
    description: 'ส่งความคิดเห็น มีดาวคะแนน หัวข้อ และข้อความแบบมีรูปแบบ ใช้จริงจากเมนูผู้ใช้ ส่งแล้วเข้าประวัติการแจ้งเตือน',
    snippet: `<app-modal-feedback [(open)]="open" (saved)="onSaved($event)" />`,
  },
];

@Component({
  selector: 'app-showcase-modal-blocks-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SfButtonComponent,
    ModalContactComponent,
    ModalPersonalComponent,
    ModalTeamMemberComponent,
    ModalManageAccessComponent,
    ModalExperienceComponent,
    ModalTransactionsComponent,
    ModalFeatureTrackComponent,
    ModalSettingsTabsComponent,
    ModalTicketComponent,
    ModalAccountComponent,
    ModalFeedbackComponent,
  ],
  template: `
    <div class="ui-stack mb-gallery">
      <p class="ui-lead">
        กล่องโต้ตอบใน <code>shared/ui/modal</code> มี 11 แบบ สร้างบน <code>app-modal</code> ที่ห่อ <code>app-sf-dialog</code> จึงมีโฟกัสวน กด Esc ปิด และรายการเลือกของ
        Syncfusion ลอยอยู่เหนือกล่อง เนื้อหาถูกสร้างเมื่อเปิดครั้งแรกและเริ่มใหม่ทุกครั้ง ช่องไล่เข้าทีละช่อง ส่งไม่ผ่านกล่องสั่นและโฟกัสช่องที่ผิด จอโทรศัพท์เป็นแผ่นล่าง
      </p>

      @for (c of cases; track c.id) {
        <section class="mb-case ui-panel" [attr.aria-labelledby]="'mb-' + c.id">
          <div class="mb-meta">
            <h3 class="mb-title" [id]="'mb-' + c.id">{{ c.title }}</h3>
            <p class="ui-header-sub">{{ c.description }}</p>
          </div>
          <div class="mb-actions">
            <app-sf-button content="เปิดตัวอย่าง" variant="primary" [stateMotion]="true" (clicked)="show(c.id)" />
          </div>
          <p class="mb-last" aria-live="polite">
            <span class="ui-eyebrow">เหตุการณ์ล่าสุด</span>
            {{ events()[c.id] || 'ยังไม่มี' }}
          </p>
          <details class="mb-code">
            <summary>วิธีใช้</summary>
            <pre class="ui-code"><code>{{ c.snippet }}</code></pre>
          </details>
        </section>
      }
    </div>

    <app-modal-contact [open]="is('contact')" (openChange)="setOpen('contact', $event)" (saved)="done('contact', $event.name)" />
    <app-modal-personal [open]="is('personal')" (openChange)="setOpen('personal', $event)" (saved)="done('personal', $event.first + ' ' + $event.last)" />
    <app-modal-team-member [open]="is('team')" (openChange)="setOpen('team', $event)" (saved)="done('team', $event.name)" />
    <app-modal-manage-access [open]="is('access')" (openChange)="setOpen('access', $event)" (saved)="done('access', 'มีสิทธิ์ ' + $event.members.length + ' คน')" />
    <app-modal-experience [open]="is('experience')" (openChange)="setOpen('experience', $event)" (saved)="done('experience', $event.title + ' ที่ ' + $event.company)" />
    <app-modal-transactions [open]="is('transactions')" (openChange)="setOpen('transactions', $event)" (exported)="done('transactions', 'ส่งออก ' + $event)" />
    <app-modal-feature-track [open]="is('track')" (openChange)="setOpen('track', $event)" (saved)="done('track', $event.name + ' (' + $event.filters.length + ' เงื่อนไข)')" />
    <app-modal-settings-tabs [open]="is('tabs')" (openChange)="setOpen('tabs', $event)" (saved)="done('tabs', 'บันทึกการตั้งค่าของ ' + $event.name)" />
    <app-modal-ticket [open]="is('ticket')" (openChange)="setOpen('ticket', $event)" (saved)="done('ticket', $event.subject)" />
    <app-modal-account [open]="is('account')" (openChange)="setOpen('account', $event)" />
    <app-modal-feedback [open]="is('feedback')" (openChange)="setOpen('feedback', $event)" (saved)="done('feedback', 'คะแนน ' + $event.rating + ' ดาว')" />
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .mb-gallery { --ui-gap: var(--space-4); }
    .mb-case { --panel-pad: var(--space-4); display: grid; gap: var(--space-2-5); min-width: 0; }
    .mb-meta { display: grid; gap: var(--space-0-5); }
    .mb-title { margin: 0; font-size: var(--text-lg); }
    .mb-actions { display: flex; }
    .mb-last { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .mb-code summary { cursor: pointer; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class ShowcaseModalBlocksScreen {
  private readonly notice = inject(ShellNotice);

  protected readonly cases = CASES;
  protected readonly events = signal<Record<string, string>>({});
  private readonly openId = signal('');

  protected is(id: string): boolean {
    return this.openId() === id;
  }

  protected show(id: string): void {
    this.openId.set(id);
  }

  protected setOpen(id: string, open: boolean): void {
    if (open) this.openId.set(id);
    else if (this.openId() === id) this.openId.set('');
  }

  protected done(id: string, text: string): void {
    this.events.update((current) => ({ ...current, [id]: `บันทึก: ${text}` }));
    this.notice.success(text);
  }
}
