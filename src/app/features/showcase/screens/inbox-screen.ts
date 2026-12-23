import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { localeSignal, t, type MessageKey } from '../../../core/i18n';
import { SessionService } from '../../../core/session';
import { ShellNotice } from '../../../core/shell-notice';
import {
  FormFieldComponent,
  HeaderTabsNavComponent,
  ListGlyphComponent,
  ModalActionsComponent,
  ModalComponent,
  ModalFormComponent,
  PersonAvatarComponent,
  StatusBadgeComponent,
  formatRelativeTime,
  type HeaderAction,
  type HeaderActionEvent,
  type HeaderTab,
} from '../../../shared/ui';
import { sampleInbox } from './inbox-data';
import {
  INBOX_FOLDERS,
  composeIssues,
  folderCount,
  inFolder,
  patchMessage,
  unreadCount,
  urgentCount,
  visibleMessages,
  type ComposeField,
  type InboxFlag,
  type InboxFolder,
  type InboxMessage,
} from './inbox-model';

const FLAG_TONE: Record<InboxFlag, 'danger' | 'warning' | 'info'> = {
  urgent: 'danger',
  pending: 'warning',
  fyi: 'info',
};

const FLAG_KEY: Record<InboxFlag, MessageKey> = {
  urgent: 'inboxFlagUrgent',
  pending: 'inboxFlagPending',
  fyi: 'inboxFlagFyi',
};

const FOLDER_KEY: Record<InboxFolder, MessageKey> = {
  inbox: 'inboxFolderInbox',
  starred: 'inboxFolderStarred',
  sent: 'inboxFolderSent',
  archive: 'inboxFolderArchive',
};

let nextId = 1;

@Component({
  selector: 'app-showcase-inbox-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormFieldComponent,
    HeaderTabsNavComponent,
    ListGlyphComponent,
    ModalActionsComponent,
    ModalComponent,
    ModalFormComponent,
    PersonAvatarComponent,
    StatusBadgeComponent,
  ],
  template: `
    <section class="inbox">
      <app-header-tabs-nav
        [title]="copy().title"
        [tabs]="tabs()"
        [(tab)]="folder"
        [actions]="actions()"
        (action)="onHeader($event)"
      />
      <p class="inbox-lead">{{ summary() }}</p>

      <div class="inbox-split" [attr.data-pane]="selected() && pane() === 'read' ? 'read' : 'list'">
        <div class="inbox-list ui-panel">
          <div class="inbox-tools">
            <label class="inbox-search">
              <app-list-glyph name="search" />
              <input
                class="e-input"
                type="search"
                [value]="query()"
                [placeholder]="copy().search"
                [attr.aria-label]="copy().search"
                (input)="onQuery($event)"
              />
            </label>
            <button
              type="button"
              class="e-btn ui-press"
              [class.e-primary]="unreadOnly()"
              [attr.aria-pressed]="unreadOnly()"
              (click)="unreadOnly.set(!unreadOnly())"
            >
              {{ copy().unreadOnly }}
            </button>
          </div>

          @if (visible().length === 0) {
            <p class="inbox-empty ui-fade">{{ copy().empty }}</p>
          } @else {
            <ul class="inbox-rows">
              @for (message of visible(); track message.id; let i = $index) {
                <li class="ui-rise" [style.--i]="i" animate.leave="ui-leave">
                  <button
                    type="button"
                    class="inbox-row ui-motion ui-focus"
                    [class.is-active]="message.id === selectedId()"
                    [class.is-unread]="message.unread"
                    (click)="open(message.id)"
                  >
                    <app-person-avatar [name]="message.from" size="sm" />
                    <span class="inbox-row-main">
                      <span class="inbox-row-top">
                        <span class="inbox-from">
                          @if (message.unread) {
                            <span class="inbox-dot" aria-hidden="true"></span>
                            <span class="ui-visually-hidden">{{ copy().unread }}: </span>
                          }
                          {{ message.from }}
                        </span>
                        <span class="inbox-time tabular-nums">{{ when(message.at) }}</span>
                      </span>
                      <span class="inbox-subject truncate">{{ message.subject }}</span>
                      <span class="inbox-preview">{{ message.preview }}</span>
                      <span class="inbox-meta">
                        @if (message.flag; as flag) {
                          <app-status-badge [label]="flagLabel(flag)" [tone]="flagTone(flag)" />
                        }
                        @if (message.thread) {
                          <span>{{ threadLabel(message.thread) }}</span>
                        }
                        @if (message.starred) {
                          <app-list-glyph name="star" [filled]="true" />
                          <span class="ui-visually-hidden">{{ copy().starred }}</span>
                        }
                      </span>
                    </span>
                  </button>
                </li>
              }
            </ul>
          }
        </div>

        <article class="inbox-reader ui-panel">
          @if (selected(); as message) {
            @for (id of [message.id]; track id) {
              <div class="inbox-read ui-rise">
                <button type="button" class="inbox-back e-btn ui-press" (click)="pane.set('list')">{{ copy().back }}</button>
                <header class="inbox-read-head">
                  <h2>{{ message.subject }}</h2>
                  <div class="inbox-read-tools">
                    <button
                      type="button"
                      class="e-btn e-icon-btn ui-press"
                      [attr.aria-pressed]="message.starred"
                      [attr.aria-label]="message.starred ? copy().unstar : copy().star"
                      (click)="toggleStar(message)"
                    >
                      <app-list-glyph name="star" [filled]="message.starred" />
                    </button>
                    <button
                      type="button"
                      class="e-btn e-icon-btn ui-press"
                      [attr.aria-label]="copy().markUnread"
                      (click)="markUnread(message)"
                    >
                      <app-list-glyph name="mail" />
                    </button>
                    <button
                      type="button"
                      class="e-btn e-icon-btn ui-press"
                      [attr.aria-label]="message.folder === 'archive' ? copy().restore : copy().archive"
                      (click)="toggleArchive(message)"
                    >
                      <app-list-glyph name="folder" />
                    </button>
                  </div>
                </header>

                <div class="inbox-sender">
                  <app-person-avatar [name]="message.from" size="md" />
                  <div>
                    <strong>{{ message.from }}</strong>
                    <p class="ui-note">{{ message.email }} · {{ when(message.at) }}</p>
                  </div>
                  @if (message.flag; as flag) {
                    <app-status-badge [label]="flagLabel(flag)" [tone]="flagTone(flag)" />
                  }
                </div>

                <p class="inbox-body">{{ message.body }}</p>

                @for (reply of message.replies; track reply.id) {
                  <div class="inbox-reply ui-fade">
                    <strong>{{ reply.from }}</strong>
                    <p>{{ reply.body }}</p>
                    <span class="ui-note">{{ when(reply.at) }}</span>
                  </div>
                }

                @if (message.thread) {
                  <p class="ui-note">{{ threadLabel(message.thread) }}</p>
                }

                @if (message.related; as related) {
                  <button type="button" class="inbox-related ui-panel ui-motion ui-lift ui-press" (click)="openRelated(related.route)">
                    <span>
                      <strong>{{ copy().openIn }}</strong>
                      <span class="ui-note">{{ label(related.labelKey) }}</span>
                    </span>
                    <app-list-glyph name="arrow" />
                  </button>
                }

                <label class="inbox-compose-reply">
                  <span class="ui-visually-hidden">{{ replyPlaceholder(message.from) }}</span>
                  <textarea
                    class="e-input"
                    rows="3"
                    [value]="reply()"
                    [placeholder]="replyPlaceholder(message.from)"
                    (input)="onReply($event)"
                    (keydown)="onReplyKey($event)"
                  ></textarea>
                </label>
                <div class="inbox-send">
                  <span class="ui-note">{{ copy().sendHint }}</span>
                  <button type="button" class="e-btn e-primary ui-press" (click)="sendReply()">{{ copy().sendReply }}</button>
                </div>
              </div>
            }
          } @else {
            <p class="inbox-empty ui-rise">{{ copy().pick }}</p>
          }
        </article>
      </div>
    </section>

    <app-modal #composeModal [title]="copy().composeTitle" [(open)]="composeOpen" size="md">
      @if (composeModal.mounted()) {
        <app-modal-form>
          <app-form-field controlId="inbox-to" [label]="copy().to" [required]="true" [error]="fieldError('to')">
            <input id="inbox-to" class="e-input" [value]="draftTo()" (input)="draftTo.set(read($event))" />
          </app-form-field>
          <app-form-field controlId="inbox-subject" [label]="copy().subject" [required]="true" [error]="fieldError('subject')">
            <input id="inbox-subject" class="e-input" [value]="draftSubject()" (input)="draftSubject.set(read($event))" />
          </app-form-field>
          <app-form-field controlId="inbox-body" [label]="copy().message" [required]="true" [error]="fieldError('body')">
            <textarea id="inbox-body" class="e-input" rows="5" [value]="draftBody()" (input)="draftBody.set(read($event))"></textarea>
          </app-form-field>
        </app-modal-form>
      }
      <app-modal-actions
        footer
        [cancelLabel]="copy().discard"
        [submitLabel]="copy().send"
        (cancelled)="composeOpen.set(false)"
        (submitted)="sendCompose()"
      />
    </app-modal>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .inbox { display: grid; gap: var(--space-3); min-width: 0; min-height: min(42rem, calc(var(--ws-pane-h, 100dvh) - var(--space-6))); }
    .inbox-lead { margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .inbox-split {
      display: grid;
      grid-template-columns: minmax(16rem, 22rem) minmax(0, 1fr);
      gap: var(--space-3);
      min-width: 0;
      min-height: 0;
      flex: 1;
    }
    .inbox-list, .inbox-reader { min-width: 0; min-height: 0; overflow: auto; }
    .inbox-tools { display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: center; margin-bottom: var(--space-3); }
    .inbox-search { display: flex; align-items: center; gap: var(--space-2); flex: 1 1 12rem; min-width: 0; color: var(--muted); }
    .inbox-search input { width: 100%; }
    .inbox-rows { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-2); }
    .inbox-row {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      gap: var(--space-2);
      width: 100%;
      padding: var(--space-2);
      border: 1px solid transparent;
      border-radius: var(--radius-card);
      background: transparent;
      color: inherit;
      text-align: start;
      cursor: pointer;
    }
    .inbox-row:hover { background: color-mix(in srgb, var(--primary-bright) 8%, transparent); }
    .inbox-row.is-active {
      border-color: color-mix(in srgb, var(--primary-bright) 45%, transparent);
      background: color-mix(in srgb, var(--primary-bright) 14%, transparent);
    }
    .inbox-row.is-unread .inbox-from, .inbox-row.is-unread .inbox-subject { font-weight: 700; }
    .inbox-row-main { display: grid; gap: var(--space-1); min-width: 0; }
    .inbox-row-top { display: flex; justify-content: space-between; gap: var(--space-2); }
    .inbox-from { display: inline-flex; align-items: center; gap: var(--space-1); min-width: 0; }
    .inbox-dot { width: 0.5rem; height: 0.5rem; border-radius: var(--radius-pill); background: var(--primary-bright); flex: none; }
    .inbox-time, .inbox-preview, .inbox-meta { color: var(--muted); font-size: var(--text-sm); }
    .inbox-preview { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .inbox-meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }
    .inbox-reader { display: grid; align-content: start; gap: var(--space-3); }
    .inbox-read { display: grid; align-content: start; gap: var(--space-3); min-width: 0; }
    .inbox-read-head { display: flex; justify-content: space-between; gap: var(--space-3); align-items: start; }
    .inbox-read-head h2 { margin: 0; font-size: var(--text-lg); }
    .inbox-read-tools { display: flex; gap: var(--space-1); }
    .inbox-sender { display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: center; }
    .inbox-sender p, .inbox-body, .inbox-reply p { margin: 0; }
    .inbox-reply { display: grid; gap: var(--space-1); padding-top: var(--space-2); border-top: 1px solid var(--line); }
    .inbox-related {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: var(--space-3);
      width: 100%;
      text-align: start;
      cursor: pointer;
      color: inherit;
    }
    .inbox-related span { display: grid; gap: var(--space-0-5); }
    .inbox-send { display: flex; justify-content: space-between; align-items: center; gap: var(--space-2); }
    .inbox-empty { margin: 0; color: var(--muted); }
    .inbox-back { display: none; justify-self: start; }
    @media (max-width: 900px) {
      .inbox-split { grid-template-columns: minmax(0, 1fr); }
      .inbox-split[data-pane='list'] .inbox-reader { display: none; }
      .inbox-split[data-pane='read'] .inbox-list { display: none; }
      .inbox-back { display: inline-flex; }
    }
  `,
})
export class ShowcaseInboxScreen {
  private readonly notice = inject(ShellNotice);
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);
  private readonly composeModal = viewChild<ModalComponent>('composeModal');

  protected readonly messages = signal<InboxMessage[]>(
    sampleInbox().map((message) => (message.id === 'm1' ? { ...message, unread: false } : message)),
  );
  protected readonly folder = signal<string>('inbox');
  protected readonly query = signal('');
  protected readonly unreadOnly = signal(false);
  protected readonly selectedId = signal<string | null>('m1');
  protected readonly pane = signal<'list' | 'read'>('list');
  protected readonly reply = signal('');
  protected readonly composeOpen = signal(false);
  protected readonly draftTo = signal('');
  protected readonly draftSubject = signal('');
  protected readonly draftBody = signal('');
  protected readonly tried = signal(false);

  protected readonly copy = computed(() => (localeSignal(), {
    title: t('inboxTitle'),
    search: t('inboxSearch'),
    unreadOnly: t('inboxUnreadOnly'),
    unread: t('inboxUnread'),
    empty: t('inboxEmpty'),
    back: t('inboxBack'),
    star: t('inboxStar'),
    unstar: t('inboxUnstar'),
    starred: t('inboxStarred'),
    markUnread: t('inboxMarkUnread'),
    archive: t('inboxArchive'),
    restore: t('inboxRestore'),
    openIn: t('inboxOpenIn'),
    sendHint: t('inboxSendHint'),
    sendReply: t('inboxSendReply'),
    pick: t('inboxPick'),
    composeTitle: t('inboxComposeTitle'),
    to: t('inboxTo'),
    subject: t('inboxSubject'),
    message: t('inboxMessage'),
    discard: t('inboxDiscard'),
    send: t('inboxSend'),
    required: t('inboxRequired'),
  }));

  protected readonly tabs = computed<HeaderTab[]>(() => {
    localeSignal();
    const rows = this.messages();
    return INBOX_FOLDERS.map((id) => ({ id, label: t(FOLDER_KEY[id]), count: folderCount(rows, id) }));
  });

  protected readonly actions = computed<HeaderAction[]>(() => (localeSignal(), [
    { id: 'compose', label: t('inboxCompose'), variant: 'primary', icon: 'e-icons e-edit' },
  ]));

  protected readonly visible = computed(() =>
    visibleMessages(this.messages(), this.folderId(), this.query(), this.unreadOnly()),
  );

  protected readonly selected = computed(() => {
    const message = this.messages().find((row) => row.id === this.selectedId());
    if (!message || !inFolder(message, this.folderId())) return null;
    return message;
  });

  protected readonly summary = computed(() => {
    localeSignal();
    return t('inboxSummary')
      .replace('{unread}', String(unreadCount(this.messages())))
      .replace('{urgent}', String(urgentCount(this.messages())));
  });

  protected folderId(): InboxFolder {
    const value = this.folder();
    return INBOX_FOLDERS.includes(value as InboxFolder) ? (value as InboxFolder) : 'inbox';
  }

  protected when(at: string): string {
    localeSignal();
    return formatRelativeTime(at);
  }

  protected flagLabel(flag: InboxFlag): string {
    localeSignal();
    return t(FLAG_KEY[flag]);
  }

  protected flagTone(flag: InboxFlag): 'danger' | 'warning' | 'info' {
    return FLAG_TONE[flag];
  }

  protected threadLabel(count: number): string {
    localeSignal();
    return t('inboxThread').replace('{n}', String(count));
  }

  protected label(key: string): string {
    localeSignal();
    return t(key as MessageKey);
  }

  protected replyPlaceholder(name: string): string {
    localeSignal();
    return t('inboxReplyTo').replace('{name}', name);
  }

  protected fieldError(field: ComposeField): string {
    if (!this.tried()) return '';
    const draft = { to: this.draftTo(), subject: this.draftSubject(), body: this.draftBody() };
    return composeIssues(draft).includes(field) ? this.copy().required : '';
  }

  protected onHeader(event: HeaderActionEvent): void {
    if (event.id === 'compose') this.openCompose();
  }

  protected onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected onReply(event: Event): void {
    this.reply.set((event.target as HTMLTextAreaElement).value);
  }

  protected read(event: Event): string {
    return (event.target as HTMLInputElement | HTMLTextAreaElement).value;
  }

  protected open(id: string): void {
    this.selectedId.set(id);
    this.reply.set('');
    this.pane.set('read');
    this.messages.update((rows) => patchMessage(rows, id, { unread: false }));
  }

  protected toggleStar(message: InboxMessage): void {
    this.messages.update((rows) => patchMessage(rows, message.id, { starred: !message.starred }));
  }

  protected markUnread(message: InboxMessage): void {
    this.messages.update((rows) => patchMessage(rows, message.id, { unread: true }));
    this.pane.set('list');
    this.notice.info(t('inboxMarkedUnread'));
  }

  protected toggleArchive(message: InboxMessage): void {
    const folder = message.folder === 'archive' ? 'inbox' : 'archive';
    this.messages.update((rows) => patchMessage(rows, message.id, { folder, unread: false }));
    this.selectedId.set(null);
    this.pane.set('list');
    this.notice.info(t(folder === 'archive' ? 'inboxArchived' : 'inboxRestored'));
  }

  protected openRelated(route: string): void {
    void this.router.navigateByUrl(route);
  }

  protected onReplyKey(event: KeyboardEvent): void {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      this.sendReply();
    }
  }

  protected sendReply(): void {
    const message = this.selected();
    const body = this.reply().trim();
    if (!message || !body) {
      this.notice.info(t('inboxReplyEmpty'));
      return;
    }
    const reply = {
      id: `r${nextId++}`,
      from: this.session.user()?.name ?? t('inboxMe'),
      body,
      at: new Date().toISOString(),
    };
    this.messages.update((rows) =>
      patchMessage(rows, message.id, { replies: [...message.replies, reply], unread: false }),
    );
    this.reply.set('');
    this.notice.success(t('inboxReplySent'));
  }

  protected openCompose(): void {
    this.tried.set(false);
    this.draftTo.set('');
    this.draftSubject.set('');
    this.draftBody.set('');
    this.composeOpen.set(true);
  }

  protected sendCompose(): void {
    this.tried.set(true);
    const draft = { to: this.draftTo().trim(), subject: this.draftSubject().trim(), body: this.draftBody().trim() };
    if (composeIssues(draft).length) {
      this.composeModal()?.reject();
      return;
    }
    const sent: InboxMessage = {
      id: `s${nextId++}`,
      folder: 'sent',
      from: this.session.user()?.name ?? t('inboxMe'),
      email: this.session.user()?.email ?? 'me@company.co.th',
      subject: draft.subject,
      preview: draft.body,
      body: draft.body,
      at: new Date().toISOString(),
      unread: false,
      starred: false,
      replies: [],
    };
    this.messages.update((rows) => [sent, ...rows]);
    this.composeOpen.set(false);
    this.folder.set('sent');
    this.selectedId.set(sent.id);
    this.pane.set('read');
    this.notice.success(t('inboxSent'));
  }
}
