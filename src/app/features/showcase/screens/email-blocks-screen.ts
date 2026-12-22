import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ShellNotice } from '../../../core/shell-notice';
import {
  EMAIL_SENDERS,
  EmailComposeComponent,
  EmailComposeModalComponent,
  EmailInboxComponent,
  draftToMessage,
  htmlToText,
  sampleEmails,
  type EmailDraft,
  type EmailMessage,
} from '../../../shared/ui';

interface EmailCase {
  id: string;
  title: string;
  description: string;
  snippet: string;
}

const CASES: readonly EmailCase[] = [
  {
    id: 'compose',
    title: 'เขียนอีเมล',
    description: 'ผู้ส่ง ผู้รับแบบชิป (วางหลายรายการได้) Cc และ Bcc ที่คลี่เปิดเมื่อกดเพิ่ม หัวข้อ ข้อความแบบ rich text และไฟล์แนบรวมไม่เกิน 10 MB กดส่งทั้งที่ยังไม่ครบ ฟอร์มสั่นแล้วโฟกัสช่องแรกที่ต้องแก้ ส่งสำเร็จแล้วขึ้นการ์ดยืนยัน ทิ้งร่างที่มีข้อความจะถามก่อน',
    snippet: `<app-email-compose (sent)="onSent($event)" (discarded)="onDiscarded()" />`,
  },
  {
    id: 'reply',
    title: 'ตอบกลับหรือส่งต่อ',
    description: 'ส่ง draft ที่เติมไว้เข้า input initial ฟอร์มจะเริ่มใหม่จากค่านั้น เช่น Re: หัวข้อ ผู้รับ และข้อความต้นฉบับอ้างอิงใต้ช่องพิมพ์ Cc ที่มีค่าจะคลี่เปิดให้เอง',
    snippet: `<app-email-compose [initial]="{ to: ['napa@client.example'], subject: replySubject(m.subject), body: quoteHtml(m, '{name} เขียนว่า:') }" />`,
  },
  {
    id: 'modal',
    title: 'หน้าต่างข้อความใหม่',
    description: 'ฟอร์มเดียวกันใน app-modal สร้างเมื่อเปิดหน้าต่าง จึงเริ่มว่างทุกครั้ง กดทิ้งร่างแล้วหน้าต่างปิด ส่งแล้วเห็นการ์ดยืนยันก่อนปิดเอง',
    snippet: `<app-email-compose-modal [(open)]="open" (sent)="onSent($event)" />`,
  },
  {
    id: 'inbox',
    title: 'กล่องจดหมาย',
    description: 'โฟลเดอร์พร้อมจำนวน ค้นหา รายการอีเมลที่ยังไม่อ่านเป็นตัวหนาพร้อมจุดและคำกำกับ ดาว และบานอ่านที่ตอบกลับ ส่งต่อ ทำเป็นยังไม่อ่าน หรือลบไปถังขยะได้ (ลบในถังขยะถามยืนยัน) ลูกศรขึ้นลงเลื่อนระหว่างอีเมล ใต้ 600px แสดงรายการหรืออีเมลทีละอย่างพร้อมปุ่มกลับ ข้อความที่ส่งจากหน้าต่างไปอยู่ในโฟลเดอร์ส่งแล้ว',
    snippet: `<app-email-inbox [(messages)]="messages" (composeRequested)="openComposer($event)" />`,
  },
];

const REPLY_INITIAL: Partial<EmailDraft> = {
  to: ['napa@client.example'],
  cc: ['support@company.co.th'],
  subject: 'Re: โอนเงินในแอปธนาคารออนไลน์ไม่ได้',
  body: '<p><br></p><p>นภา ศรีสุข เขียนว่า:</p><blockquote><p>สวัสดีค่ะ ดิฉันมีปัญหาทำธุรกรรมในแอปธนาคารออนไลน์</p></blockquote>',
};

let nextSentId = 1;

@Component({
  selector: 'app-showcase-email-blocks-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EmailComposeComponent, EmailComposeModalComponent, EmailInboxComponent],
  template: `
    <div class="ui-stack eb-gallery">
      <p class="ui-lead">
        บล็อกอีเมลใน <code>shared/ui/email</code> มี 4 แบบ ประกอบจากช่องผู้รับแบบชิป <code>app-email-recipients</code> ไฟล์แนบ <code>app-email-attachments</code>
        ฟอร์มเขียน <code>app-email-compose</code> และกล่องจดหมาย <code>app-email-inbox</code> ข้อมูลทั้งหมดอยู่ในหน้านี้ ไม่มีการส่งออกไปที่ใด
      </p>

      @for (c of cases; track c.id) {
        <section class="eb-case" [attr.aria-labelledby]="'eb-' + c.id">
          <div class="eb-meta">
            <h3 class="eb-title" [id]="'eb-' + c.id">{{ c.title }}</h3>
            <p class="ui-header-sub">{{ c.description }}</p>
          </div>

          <div class="eb-demo" [class.ui-panel]="c.id === 'modal'">
            @defer (on viewport) {
              @switch (c.id) {
                @case ('compose') {
                  <app-email-compose (sent)="onSent('compose', $event)" (discarded)="log('compose', 'ทิ้งร่างแล้ว')" />
                }
                @case ('reply') {
                  <app-email-compose [initial]="replyInitial" title="ตอบกลับ" (sent)="onSent('reply', $event)" (discarded)="log('reply', 'ทิ้งร่างแล้ว')" />
                }
                @case ('modal') {
                  <button type="button" class="e-btn e-primary ui-press" (click)="modalOpen.set(true)">เปิดข้อความใหม่</button>
                  <app-email-compose-modal [(open)]="modalOpen" (sent)="onSent('modal', $event)" />
                }
                @case ('inbox') {
                  <app-email-inbox [(messages)]="messages" (composeRequested)="openComposer($event)" />
                  <app-email-compose-modal [(open)]="inboxComposeOpen" [initial]="inboxInitial()" (sent)="onInboxSent($event)" />
                }
              }
            } @placeholder {
              <div class="eb-hold"></div>
            }
          </div>

          <p class="eb-last" aria-live="polite">
            <span class="ui-eyebrow">เหตุการณ์ล่าสุด</span>
            {{ events()[c.id] || 'ยังไม่มี' }}
          </p>
          <details class="eb-code">
            <summary>วิธีใช้</summary>
            <pre class="ui-code"><code>{{ c.snippet }}</code></pre>
          </details>
        </section>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .eb-gallery { --ui-gap: var(--space-6); }
    .eb-case { display: grid; gap: var(--space-2); min-width: 0; }
    .eb-meta { display: grid; gap: var(--space-0-5); }
    .eb-title { margin: 0; font-size: var(--text-lg); }
    .eb-demo { --panel-pad: var(--space-5); min-width: 0; }
    .eb-hold { min-height: 280px; }
    .eb-last { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .eb-code summary { cursor: pointer; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class ShowcaseEmailBlocksScreen {
  private readonly notice = inject(ShellNotice);

  protected readonly cases = CASES;
  protected readonly replyInitial = REPLY_INITIAL;
  protected readonly events = signal<Record<string, string>>({});
  protected readonly modalOpen = signal(false);
  protected readonly messages = signal<readonly EmailMessage[]>(sampleEmails());
  protected readonly inboxComposeOpen = signal(false);
  protected readonly inboxInitial = signal<Partial<EmailDraft> | null>(null);

  protected onSent(id: string, draft: EmailDraft): void {
    this.log(id, `ส่งถึง ${draft.to.join(', ')} หัวข้อ "${draft.subject}" ไฟล์แนบ ${draft.attachments.length} ไฟล์`);
  }

  protected openComposer(initial: Partial<EmailDraft> | null): void {
    this.inboxInitial.set(initial);
    this.inboxComposeOpen.set(true);
  }

  /** Puts what the composer sent into the Sent folder of the inbox next to it. */
  protected onInboxSent(draft: EmailDraft): void {
    const sender = EMAIL_SENDERS.find((item) => item.id === draft.from);
    const message = draftToMessage(draft, `sent-${nextSentId++}`, sender?.text.split(' <')[0] ?? draft.from);
    this.messages.update((list) => [message, ...list]);
    this.log('inbox', `ส่งถึง ${draft.to.join(', ')} (${htmlToText(draft.body).length} ตัวอักษร)`);
    this.notice.success('เพิ่มเข้าโฟลเดอร์ส่งแล้ว');
  }

  protected log(id: string, text: string): void {
    this.events.update((current) => ({ ...current, [id]: text }));
  }
}
