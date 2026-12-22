import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, model, output, signal } from '@angular/core';
import { ConfirmService } from '../../../../core/confirm.service';
import { localeSignal, t } from '../../../../core/i18n';
import { ShellNotice } from '../../../../core/shell-notice';
import { SfButtonComponent } from '../../../sf/sf-button/sf-button';
import { formatFileSize } from '../../file-size';
import { ListGlyphComponent, type ListGlyphName } from '../../list/list-glyph';
import { nextFocusIndex } from '../../modal/modal-model';
import { PersonAvatarComponent } from '../../person-avatar/person-avatar';
import { formatRelativeTime } from '../../relative-time';
import {
  EMAIL_FOLDERS,
  draftToMessage,
  escapeHtml,
  folderCount,
  forwardSubject,
  messagesIn,
  patchMessage,
  quoteHtml,
  replySubject,
  selectionAfterRemoval,
  type EmailDraft,
  type EmailFolder,
  type EmailMessage,
} from '../email-model';
import { EMAIL_SENDERS, sampleEmails } from '../email-samples';

let nextReplyId = 1;

const FOLDER_GLYPH: Record<EmailFolder, ListGlyphName> = {
  inbox: 'inbox',
  starred: 'star',
  sent: 'send',
  drafts: 'edit',
  trash: 'trash',
};

/**
 * A mail client in one block: folders with counts, a searchable message list, and a reading pane with reply,
 * forward, star, mark unread and delete. Under 600px it shows the list or the message, never both, with a back
 * button. Reply from the box under a message is sent in place; Compose and Forward ask the page to open the composer
 * (`composeRequested`) so it can use a modal or a panel. `messages` is two-way so the page can add what it sent.
 */
@Component({
  selector: 'app-email-inbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfButtonComponent, ListGlyphComponent, PersonAvatarComponent],
  template: `
    <div class="ei" [attr.data-view]="view()">
      <aside class="ei-folders ui-panel" [attr.aria-label]="copy().folders">
        <app-sf-button class="ei-compose" [content]="copy().compose" variant="primary" [stateMotion]="true" (clicked)="composeRequested.emit(null)" />
        <nav class="ei-nav" [attr.aria-label]="copy().folders">
          @for (key of folders; track key) {
            <button
              type="button"
              class="ei-folder ui-motion ui-press"
              [class.is-active]="key === folder()"
              [attr.aria-current]="key === folder() ? 'page' : null"
              (click)="selectFolder(key)"
            >
              <app-list-glyph [name]="glyph[key]" />
              <span class="ei-folder-name">{{ copy().folder[key] }}</span>
              @if (counts()[key]; as n) {
                <span class="ei-badge" [class.is-unread]="key === 'inbox'">{{ n }}</span>
              }
            </button>
          }
        </nav>
      </aside>

      <section class="ei-list ui-panel" [attr.aria-label]="copy().list">
        <div class="ei-search">
          <app-list-glyph name="search" />
          <input
            type="search"
            class="e-input"
            [value]="query()"
            [placeholder]="copy().search"
            [attr.aria-label]="copy().search"
            (input)="onSearch($event)"
          />
        </div>
        <p class="ei-count" role="status" aria-live="polite">{{ copy().count.replace('{n}', '' + visible().length) }}</p>

        @if (visible().length === 0) {
          <p class="ei-none ui-fade">{{ copy().none }}</p>
        } @else {
          <ul class="ei-items">
            @for (m of visible(); track m.id; let i = $index) {
              <li class="ei-item ui-rise" [style.--i]="i" animate.leave="ui-leave">
                <button
                  type="button"
                  class="ei-row ui-motion"
                  [class.is-active]="m.id === selectedId()"
                  [class.is-unread]="m.unread"
                  [attr.aria-current]="m.id === selectedId() ? 'true' : null"
                  (click)="open(m.id)"
                  (keydown)="onRowKey($event, i)"
                >
                  <app-person-avatar [name]="m.fromName" size="sm" />
                  <span class="ei-main">
                    <span class="ei-top">
                      <span class="ei-from">
                        @if (m.unread) {
                          <span class="ei-dot" aria-hidden="true"></span>
                          <span class="ui-visually-hidden">{{ copy().unread }}: </span>
                        }
                        {{ m.fromName }}
                      </span>
                      <span class="ei-time">{{ time(m.at) }}</span>
                    </span>
                    <span class="ei-subject">{{ m.subject }}</span>
                    <span class="ei-preview">
                      @if (m.attachments.length) {
                        <app-list-glyph name="attach" />
                        <span class="ui-visually-hidden">{{ copy().attachments.replace('{n}', '' + m.attachments.length) }}. </span>
                      }
                      {{ m.body[0] }}
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  class="ei-star ui-motion ui-press"
                  [class.is-on]="m.starred"
                  [attr.aria-pressed]="m.starred"
                  [attr.aria-label]="m.starred ? copy().unstar : copy().star"
                  (click)="toggleStar(m.id)"
                >
                  <app-list-glyph name="star" [filled]="m.starred" />
                </button>
              </li>
            }
          </ul>
        }
      </section>

      <section class="ei-reader ui-panel" [attr.aria-label]="copy().reading">
        @if (selected(); as m) {
          @for (key of [m.id]; track key) {
            <article class="ei-read ui-fade">
              <button type="button" class="ei-back ui-motion ui-press" (click)="view.set('list')">
                <app-list-glyph name="arrow" />{{ copy().back }}
              </button>

              <header class="ei-read-head">
                <h3 class="ei-read-subject">{{ m.subject }}</h3>
                <div class="ei-tools" role="toolbar" [attr.aria-label]="m.subject">
                  @if (canReply(m)) {
                    <button type="button" class="ei-tool ui-motion ui-press" (click)="focusReply()">
                      <app-list-glyph name="reply" />{{ copy().reply }}
                    </button>
                  }
                  <button type="button" class="ei-tool ui-motion ui-press" (click)="forward(m)">
                    <app-list-glyph name="forward" />{{ copy().forward }}
                  </button>
                  <button
                    type="button"
                    class="ei-tool is-icon ui-motion ui-press"
                    [class.is-on]="m.starred"
                    [attr.aria-pressed]="m.starred"
                    [attr.aria-label]="m.starred ? copy().unstar : copy().star"
                    [attr.title]="m.starred ? copy().unstar : copy().star"
                    (click)="toggleStar(m.id)"
                  >
                    <app-list-glyph name="star" [filled]="m.starred" />
                  </button>
                  <button
                    type="button"
                    class="ei-tool is-icon ui-motion ui-press"
                    [attr.aria-label]="copy().markUnread"
                    [attr.title]="copy().markUnread"
                    (click)="markUnread(m.id)"
                  >
                    <app-list-glyph name="mail" />
                  </button>
                  <button
                    type="button"
                    class="ei-tool is-icon is-danger ui-motion ui-press"
                    [attr.aria-label]="copy().delete"
                    [attr.title]="copy().delete"
                    (click)="remove(m)"
                  >
                    <app-list-glyph name="trash" />
                  </button>
                </div>
              </header>

              <div class="ei-sender">
                <app-person-avatar [name]="m.fromName" size="md" />
                <div class="ei-sender-text">
                  <strong>{{ m.fromName }}</strong>
                  <span class="ei-email">&lt;{{ m.fromEmail }}&gt;</span>
                  <span class="ei-to">{{ copy().toLine.replace('{to}', m.to.join(', ')) }}</span>
                </div>
                <time class="ei-date" [attr.datetime]="m.at">{{ fullDate(m.at) }}</time>
              </div>

              <div class="ei-body">
                @for (p of m.body; track $index) {
                  <p>{{ p }}</p>
                }
              </div>

              @if (m.attachments.length) {
                <div class="ei-files" role="group" [attr.aria-label]="copy().attachments.replace('{n}', '' + m.attachments.length)">
                  @for (f of m.attachments; track f.id) {
                    <span class="ei-file ui-pop">
                      <app-list-glyph name="attach" />
                      <span class="ei-file-name">{{ f.name }}</span>
                      <span class="ei-file-size">{{ size(f.size) }}</span>
                    </span>
                  }
                </div>
              }

              @if (canReply(m)) {
                <div class="ei-reply">
                  <label class="ui-visually-hidden" [attr.for]="'ei-reply-' + m.id">{{ copy().reply }}</label>
                  <textarea
                    class="e-input"
                    rows="3"
                    [id]="'ei-reply-' + m.id"
                    [value]="reply()"
                    [placeholder]="copy().replyPlaceholder.replace('{name}', counterpart(m).name)"
                    (input)="onReplyInput($event)"
                  ></textarea>
                  <div class="ei-reply-foot">
                    @if (repliedTo() === m.id) {
                      <p class="ei-replied ui-pop" role="status"><app-list-glyph name="check" />{{ copy().replySent }}</p>
                    }
                    <app-sf-button
                      class="ei-reply-send"
                      [content]="copy().send"
                      variant="primary"
                      [disabled]="!reply().trim()"
                      [stateMotion]="true"
                      (clicked)="sendReply(m)"
                    />
                  </div>
                </div>
              }
            </article>
          }
        } @else {
          <div class="ei-empty ui-fade">
            <span class="ei-empty-icon" aria-hidden="true"><app-list-glyph name="mail" /></span>
            <p>{{ copy().pick }}</p>
          </div>
        }
      </section>
    </div>
  `,
  styles: `
    :host { display: block; container-type: inline-size; min-width: 0; }
    .ei {
      display: grid;
      grid-template-columns: 12.5rem minmax(16rem, 23rem) minmax(0, 1fr);
      gap: var(--space-3);
      align-items: start;
    }
    .ei > * { --panel-pad: var(--space-3); min-width: 0; }
    .ei-folders { display: grid; gap: var(--space-3); }
    .ei-compose { display: block; }
    .ei-compose ::ng-deep .e-btn { width: 100%; }
    .ei-nav { display: grid; gap: var(--space-0-5); }
    .ei-folder {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-2) var(--space-2-5);
      border: 0;
      border-radius: var(--radius-sm);
      background: transparent;
      color: var(--ink);
      font: inherit;
      text-align: start;
      cursor: pointer;
    }
    .ei-folder:hover { background: color-mix(in srgb, var(--primary-bright) 10%, transparent); }
    .ei-folder:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .ei-folder.is-active { background: color-mix(in srgb, var(--primary-bright) 18%, transparent); font-weight: 600; }
    .ei-folder-name { flex: 1; min-width: 0; }
    .ei-badge {
      min-width: 1.5rem;
      padding: 0 var(--space-1-5);
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--muted) 20%, transparent);
      font-size: var(--text-xs);
      text-align: center;
    }
    .ei-badge.is-unread { background: var(--primary-bright); color: var(--on-primary); font-weight: 600; }
    .ei-search { position: relative; display: flex; align-items: center; }
    .ei-search app-list-glyph { position: absolute; inset-inline-start: var(--space-2-5); color: var(--muted); pointer-events: none; }
    .ei-search .e-input { width: 100%; padding-inline-start: var(--space-8); }
    .ei-count { margin: var(--space-2) 0; color: var(--muted); font-size: var(--text-sm); }
    .ei-none { margin: var(--space-6) 0; color: var(--muted); text-align: center; }
    .ei-items { display: grid; gap: var(--space-1); max-height: 32rem; margin: 0; padding: 0; overflow-y: auto; list-style: none; }
    .ei-item { position: relative; }
    .ei-row {
      display: flex;
      gap: var(--space-2-5);
      width: 100%;
      padding: var(--space-2-5) var(--space-9) var(--space-2-5) var(--space-2-5);
      border: 1px solid transparent;
      border-radius: var(--radius-sm);
      background: transparent;
      color: var(--ink);
      font: inherit;
      text-align: start;
      cursor: pointer;
    }
    .ei-row:hover { background: color-mix(in srgb, var(--primary-bright) 8%, transparent); }
    .ei-row:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 1px; }
    .ei-row.is-active {
      border-color: color-mix(in srgb, var(--primary-bright) 45%, transparent);
      background: color-mix(in srgb, var(--primary-bright) 14%, transparent);
    }
    .ei-main { display: grid; flex: 1; gap: 1px; min-width: 0; }
    .ei-top { display: flex; align-items: baseline; justify-content: space-between; gap: var(--space-2); }
    .ei-from { display: inline-flex; align-items: center; gap: var(--space-1-5); min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ei-time { flex: none; color: var(--muted); font-size: var(--text-xs); }
    .ei-subject, .ei-preview { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ei-preview { display: flex; align-items: center; gap: var(--space-1); color: var(--muted); font-size: var(--text-sm); }
    .ei-row.is-unread .ei-from, .ei-row.is-unread .ei-subject { font-weight: 700; }
    .ei-dot { flex: none; width: 8px; height: 8px; border-radius: var(--radius-pill); background: var(--primary-bright); }
    .ei-star {
      position: absolute;
      inset-block-start: var(--space-2);
      inset-inline-end: var(--space-2);
      display: inline-grid;
      place-items: center;
      width: 2rem;
      height: 2rem;
      border: 0;
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--muted);
      cursor: pointer;
    }
    .ei-star:hover { color: var(--ink); background: color-mix(in srgb, var(--primary-bright) 12%, transparent); }
    .ei-star:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 1px; }
    .ei-star.is-on, .ei-tool.is-on { color: var(--primary-bright); }
    .ei-reader { min-height: 24rem; }
    .ei-read { display: grid; gap: var(--space-3); }
    .ei-back {
      display: none;
      align-items: center;
      gap: var(--space-1-5);
      justify-self: start;
      padding: var(--space-1) var(--space-2);
      border: 0;
      border-radius: var(--radius-sm);
      background: transparent;
      color: var(--primary-bright);
      font: inherit;
      cursor: pointer;
    }
    .ei-back app-list-glyph { transform: scaleX(-1); }
    .ei-read-head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: var(--space-2) var(--space-3); }
    .ei-read-subject { flex: 1 1 14rem; margin: 0; font-size: var(--text-lg); overflow-wrap: anywhere; }
    .ei-tools { display: flex; flex-wrap: wrap; gap: var(--space-1); }
    .ei-tool {
      display: inline-flex;
      align-items: center;
      gap: var(--space-1-5);
      padding: var(--space-1-5) var(--space-2-5);
      border: 1px solid var(--line);
      border-radius: var(--radius-sm);
      background: transparent;
      color: var(--ink);
      font: inherit;
      font-size: var(--text-sm);
      cursor: pointer;
    }
    .ei-tool.is-icon { padding: var(--space-1-5); }
    .ei-tool:hover { border-color: var(--primary-bright); background: color-mix(in srgb, var(--primary-bright) 10%, transparent); }
    .ei-tool.is-danger:hover { border-color: var(--bad); color: var(--bad); background: color-mix(in srgb, var(--bad) 10%, transparent); }
    .ei-tool:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .ei-sender { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: var(--space-3); }
    .ei-sender-text { display: grid; min-width: 0; }
    .ei-email, .ei-to, .ei-date { color: var(--muted); font-size: var(--text-sm); overflow-wrap: anywhere; }
    .ei-body { display: grid; gap: var(--space-2); line-height: 1.7; }
    .ei-body p { margin: 0; overflow-wrap: anywhere; }
    .ei-files { display: flex; flex-wrap: wrap; gap: var(--space-2); }
    .ei-file {
      display: inline-flex;
      align-items: center;
      gap: var(--space-1-5);
      max-width: 100%;
      padding: var(--space-1) var(--space-2-5);
      border: 1px solid var(--line);
      border-radius: var(--radius-pill);
      font-size: var(--text-sm);
    }
    .ei-file-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ei-file-size { color: var(--muted); }
    .ei-reply { display: grid; gap: var(--space-2); padding-top: var(--space-3); border-top: 1px solid var(--line); }
    .ei-reply textarea { width: 100%; resize: vertical; }
    .ei-reply-foot { display: flex; align-items: center; justify-content: flex-end; gap: var(--space-3); }
    .ei-replied { display: inline-flex; align-items: center; gap: var(--space-1-5); margin: 0; color: var(--good); font-size: var(--text-sm); }
    .ei-empty { display: grid; justify-items: center; align-content: center; gap: var(--space-2); min-height: 20rem; color: var(--muted); text-align: center; }
    .ei-empty p { margin: 0; }
    .ei-empty-icon {
      display: inline-grid;
      place-items: center;
      width: 56px;
      height: 56px;
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--primary-bright) 14%, transparent);
      color: var(--primary-bright);
      font-size: var(--text-xl);
    }
    @container (max-width: 900px) {
      .ei { grid-template-columns: minmax(15rem, 21rem) minmax(0, 1fr); }
      .ei-folders { grid-column: 1 / -1; grid-template-columns: auto 1fr; align-items: center; }
      .ei-nav { display: flex; gap: var(--space-1); overflow-x: auto; }
      .ei-folder { flex: none; }
    }
    @container (max-width: 600px) {
      .ei { grid-template-columns: minmax(0, 1fr); }
      .ei-folders { grid-template-columns: minmax(0, 1fr); }
      .ei[data-view='list'] .ei-reader { display: none; }
      .ei[data-view='read'] .ei-folders, .ei[data-view='read'] .ei-list { display: none; }
      .ei-back { display: inline-flex; }
      .ei-sender { grid-template-columns: auto 1fr; }
      .ei-date { grid-column: 1 / -1; }
      .ei-items { max-height: none; }
    }
  `,
})
export class EmailInboxComponent {
  readonly messages = model<readonly EmailMessage[]>(sampleEmails());
  /** Compose (`null`) or a prefilled draft (a forward). The page decides how to show the composer. */
  readonly composeRequested = output<Partial<EmailDraft> | null>();

  private readonly confirm = inject(ConfirmService);
  private readonly notice = inject(ShellNotice);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly folders = EMAIL_FOLDERS;
  protected readonly glyph = FOLDER_GLYPH;
  protected readonly folder = signal<EmailFolder>('inbox');
  protected readonly query = signal('');
  protected readonly selectedId = signal<string | null>(null);
  protected readonly view = signal<'list' | 'read'>('list');
  protected readonly reply = signal('');
  protected readonly repliedTo = signal<string | null>(null);

  protected readonly visible = computed(() => messagesIn(this.messages(), this.folder(), this.query()));
  protected readonly selected = computed(() => this.visible().find((message) => message.id === this.selectedId()) ?? null);
  protected readonly counts = computed(() => {
    const messages = this.messages();
    return Object.fromEntries(EMAIL_FOLDERS.map((key) => [key, folderCount(messages, key)])) as Record<EmailFolder, number>;
  });

  protected readonly copy = computed(
    () =>
      (localeSignal(),
      {
        folders: t('emailFolders'),
        list: t('emailList'),
        reading: t('emailPick'),
        search: t('emailSearch'),
        compose: t('emailCompose'),
        none: t('emailNoMessages'),
        pick: t('emailPick'),
        unread: t('emailUnread'),
        star: t('emailStar'),
        unstar: t('emailUnstar'),
        reply: t('emailReply'),
        forward: t('emailForward'),
        delete: t('emailDelete'),
        back: t('emailBack'),
        trashed: t('emailTrashed'),
        markUnread: t('emailMarkUnread'),
        replyPlaceholder: t('emailReplyPlaceholder'),
        replySent: t('emailReplySent'),
        wrote: t('emailWrote'),
        toLine: t('emailToLine'),
        attachments: t('emailAttachments'),
        count: t('emailCount'),
        send: t('emailSend'),
        deleteAsk: t('emailDeleteForeverAsk'),
        folder: {
          inbox: t('emailInbox'),
          starred: t('emailStarred'),
          sent: t('emailSentBox'),
          drafts: t('emailDrafts'),
          trash: t('emailTrash'),
        } as Record<EmailFolder, string>,
      }),
  );

  protected time(at: string): string {
    return formatRelativeTime(at);
  }

  protected fullDate(at: string): string {
    return new Intl.DateTimeFormat(localeSignal() === 'en' ? 'en' : 'th', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(at));
  }

  protected size(bytes: number): string {
    return formatFileSize(bytes);
  }

  protected canReply(message: EmailMessage): boolean {
    return message.folder !== 'drafts' && message.folder !== 'trash';
  }

  /** Who a reply goes to: the sender, or for a message you sent, its first recipient. */
  protected counterpart(message: EmailMessage): { name: string; email: string } {
    const own = message.folder === 'sent' || message.folder === 'drafts';
    return own ? { name: message.to[0] ?? '', email: message.to[0] ?? '' } : { name: message.fromName, email: message.fromEmail };
  }

  protected selectFolder(key: EmailFolder): void {
    this.folder.set(key);
    this.selectedId.set(null);
    this.view.set('list');
  }

  protected onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected open(id: string): void {
    this.messages.update((list) => patchMessage(list, id, { unread: false }));
    this.selectedId.set(id);
    this.view.set('read');
    this.reply.set('');
    this.repliedTo.set(null);
  }

  protected toggleStar(id: string): void {
    const current = this.messages().find((message) => message.id === id);
    if (current) this.messages.update((list) => patchMessage(list, id, { starred: !current.starred }));
  }

  protected markUnread(id: string): void {
    this.messages.update((list) => patchMessage(list, id, { unread: true }));
    this.view.set('list');
  }

  protected async remove(message: EmailMessage): Promise<void> {
    const next = selectionAfterRemoval(this.visible(), message.id);
    if (message.folder === 'trash') {
      const ok = await this.confirm.ask({
        title: this.copy().delete,
        message: this.copy().deleteAsk,
        confirmLabel: this.copy().delete,
      });
      if (!ok) return;
      this.messages.update((list) => list.filter((item) => item.id !== message.id));
    } else {
      this.messages.update((list) => patchMessage(list, message.id, { folder: 'trash' }));
      this.notice.info(this.copy().trashed);
    }
    this.selectedId.set(next);
    this.view.set('list');
  }

  protected forward(message: EmailMessage): void {
    this.composeRequested.emit({
      subject: forwardSubject(message.subject),
      body: quoteHtml(message, this.copy().wrote),
      attachments: [...message.attachments],
    });
  }

  protected focusReply(): void {
    const box = this.host.nativeElement.querySelector<HTMLTextAreaElement>('.ei-reply textarea');
    box?.focus();
    box?.scrollIntoView({ block: 'nearest' });
  }

  protected onReplyInput(event: Event): void {
    this.reply.set((event.target as HTMLTextAreaElement).value);
  }

  protected sendReply(message: EmailMessage): void {
    const text = this.reply().trim();
    if (!text) return;
    const to = this.counterpart(message).email;
    const sender = EMAIL_SENDERS[0];
    const sent = draftToMessage(
      {
        from: sender.id,
        to: [to],
        cc: [],
        bcc: [],
        subject: replySubject(message.subject),
        body: `<p>${escapeHtml(text)}</p>`,
        attachments: [],
      },
      `reply-${nextReplyId++}`,
      sender.text.split(' <')[0],
    );
    this.messages.update((list) => [sent, ...list]);
    this.reply.set('');
    this.repliedTo.set(message.id);
    this.notice.success(this.copy().replySent);
  }

  protected onRowKey(event: KeyboardEvent, index: number): void {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const rows = this.host.nativeElement.querySelectorAll<HTMLElement>('.ei-row');
    rows[nextFocusIndex(index, rows.length, event.key)]?.focus();
  }
}
