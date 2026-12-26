import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ShellNotice } from '../../../core/shell-notice';
import {
  EMAIL_SENDERS,
  EmailComposeModalComponent,
  EmailInboxComponent,
  draftToMessage,
  htmlToText,
  sampleEmails,
  type EmailDraft,
  type EmailMessage,
} from '../../../shared/ui';

let nextSentId = 1;

/**
 * Mail recipe: one page composed from `app-email-inbox` and `app-email-compose-modal`.
 * Sample messages stay in the page. Nothing is sent from the browser.
 */
@Component({
  selector: 'app-showcase-inbox-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, EmailInboxComponent, EmailComposeModalComponent],
  template: `
    <section class="inbox-recipe ui-stack" aria-labelledby="inbox-recipe-title">
      <header class="inbox-recipe__head">
        <p class="ui-eyebrow">สูตรหน้า</p>
        <h2 id="inbox-recipe-title" class="ui-heading-2">กล่องจดหมาย</h2>
        <p class="ui-lead">
          หน้านี้ประกอบจาก <code>app-email-inbox</code> กับ <code>app-email-compose-modal</code>
          หน้าถือรายการข้อความ เปิดหน้าต่างเขียนเมื่อกล่องขอ และใส่ฉบับที่ส่งเข้าโฟลเดอร์ส่งแล้ว
          ดูชิ้นส่วนทีละแบบได้ที่
          <a routerLink="/showcase/email-blocks" [queryParams]="{ group: 'blocks' }">บล็อกอีเมล</a>
        </p>
        <pre class="ui-code"><code>{{ snippet }}</code></pre>
      </header>

      <app-email-inbox [(messages)]="messages" (composeRequested)="openComposer($event)" />
      <app-email-compose-modal [(open)]="composeOpen" [initial]="composeInitial()" (sent)="onSent($event)" />
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .inbox-recipe { --ui-gap: var(--space-4); }
    .inbox-recipe__head { display: grid; gap: var(--space-2); min-width: 0; }
    .inbox-recipe__head a { color: var(--primary-bright); }
  `,
})
export class ShowcaseInboxScreen {
  private readonly notice = inject(ShellNotice);

  protected readonly snippet = `<app-email-inbox [(messages)]="messages" (composeRequested)="openComposer($event)" />
<app-email-compose-modal [(open)]="composeOpen" [initial]="composeInitial()" (sent)="onSent($event)" />`;

  protected readonly messages = signal<readonly EmailMessage[]>(sampleEmails());
  protected readonly composeOpen = signal(false);
  protected readonly composeInitial = signal<Partial<EmailDraft> | null>(null);

  protected openComposer(initial: Partial<EmailDraft> | null): void {
    this.composeInitial.set(initial);
    this.composeOpen.set(true);
  }

  protected onSent(draft: EmailDraft): void {
    const sender = EMAIL_SENDERS.find((item) => item.id === draft.from);
    const message = draftToMessage(draft, `sent-${nextSentId++}`, sender?.text.split(' <')[0] ?? draft.from);
    this.messages.update((list) => [message, ...list]);
    this.notice.success(`ส่งถึง ${draft.to.join(', ')} (${htmlToText(draft.body).length} ตัวอักษร)`);
  }
}
