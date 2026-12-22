import { ChangeDetectionStrategy, Component, computed, inject, input, model, output, signal } from '@angular/core';
import { ConfirmService } from '../../../../core/confirm.service';
import { localeSignal, t } from '../../../../core/i18n';
import { ListGlyphComponent } from '../../list/list-glyph';
import { formatRelativeTime } from '../../relative-time';
import {
  groupSessionsByDay,
  removeSession,
  sessionAfterRemoval,
  sessionTitle,
  upsertSession,
  type ChatAssist,
  type ChatMessage,
  type ChatSession,
} from '../ai-chat-model';
import { SAMPLE_CHAT_SUGGESTIONS, sampleChatSessions } from '../ai-chat-samples';
import { ChatComponent, type ChatActivity } from '../chat';

let nextSessionId = 1;

/**
 * Chats with a history. A list on the left groups past chats under Today, Yesterday and Earlier; New chat opens an empty
 * one that shows topic buttons; a chat is named after its first prompt; deleting asks first. Each chat is built again
 * when it is opened, so a reply still being written is stopped when you move to another chat. Under 640px the list folds
 * behind a "History" button.
 */
@Component({
  selector: 'app-chat-history',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChatComponent, ListGlyphComponent],
  template: `
    <div class="chh" [class.is-open]="historyOpen()" [style.--chh-h]="height()">
      <aside class="chh-side ui-panel" [attr.aria-label]="copy().history">
        <button type="button" class="e-btn e-primary chh-new ui-press" (click)="newChat()">
          <app-list-glyph name="plus" />{{ copy().newChat }}
        </button>
        <nav class="chh-nav" [attr.aria-label]="copy().history">
          @for (group of groups(); track group.key) {
            <div class="chh-group">
              <span class="ui-eyebrow">{{ copy().group[group.key] }}</span>
              <ul class="chh-list">
                @for (session of group.sessions; track session.id; let i = $index) {
                  <li class="chh-item ui-rise" [style.--i]="i" animate.leave="ui-leave">
                    <button
                      type="button"
                      class="chh-row ui-motion"
                      [class.is-active]="session.id === activeId()"
                      [attr.aria-current]="session.id === activeId() ? 'true' : null"
                      (click)="open(session.id)"
                    >
                      <span class="chh-title">{{ session.title }}</span>
                      <span class="chh-time">{{ time(session.updatedAt) }}</span>
                    </button>
                    <button
                      type="button"
                      class="chh-del ui-motion ui-press"
                      [attr.aria-label]="copy().delete + ': ' + session.title"
                      [attr.title]="copy().delete"
                      (click)="remove(session)"
                    >
                      <app-list-glyph name="trash" />
                    </button>
                  </li>
                }
              </ul>
            </div>
          } @empty {
            <p class="chh-none">{{ copy().none }}</p>
          }
        </nav>
      </aside>

      <section class="chh-main ui-panel">
        <header class="chh-head">
          <button
            type="button"
            class="e-btn chh-toggle ui-press"
            [attr.aria-expanded]="historyOpen()"
            (click)="historyOpen.set(!historyOpen())"
          >
            <app-list-glyph name="chat" />{{ copy().toggle }}
          </button>
          <h3 class="chh-name">{{ active().title }}</h3>
        </header>
        @for (key of [activeId()]; track key) {
          <app-chat
            height="100%"
            [messages]="active().messages"
            (messagesChange)="onMessages($event)"
            [assist]="assist()"
            [suggestions]="suggestions()"
            [note]="true"
            (activity)="activity.emit($event)"
          />
        }
      </section>
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; container-type: inline-size; }
    .chh { display: grid; grid-template-columns: 16rem minmax(0, 1fr); gap: var(--space-3); height: var(--chh-h, 36rem); min-width: 0; }
    .chh > * { --panel-pad: var(--space-3); min-width: 0; min-height: 0; }
    .chh-side { display: grid; grid-template-rows: auto minmax(0, 1fr); gap: var(--space-3); }
    .chh-new { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1-5); width: 100%; }
    .chh-nav { display: grid; align-content: start; gap: var(--space-3); min-height: 0; overflow-y: auto; }
    .chh-group { display: grid; gap: var(--space-1); }
    .chh-list { display: grid; gap: var(--space-0-5); margin: 0; padding: 0; list-style: none; }
    .chh-item { position: relative; }
    .chh-row {
      display: grid;
      gap: 1px;
      width: 100%;
      padding: var(--space-2) var(--space-9) var(--space-2) var(--space-2-5);
      border: 1px solid transparent;
      border-radius: var(--radius-sm);
      background: transparent;
      color: var(--ink);
      font: inherit;
      text-align: start;
      cursor: pointer;
    }
    .chh-row:hover { background: color-mix(in srgb, var(--primary-bright) 8%, transparent); }
    .chh-row:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 1px; }
    .chh-row.is-active { border-color: color-mix(in srgb, var(--primary-bright) 45%, transparent); background: color-mix(in srgb, var(--primary-bright) 14%, transparent); }
    .chh-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .chh-time { color: var(--muted); font-size: var(--text-xs); }
    .chh-del {
      position: absolute;
      inset-block-start: var(--space-2);
      inset-inline-end: var(--space-1-5);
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
    .chh-del:hover, .chh-del:focus-visible { color: var(--bad); background: color-mix(in srgb, var(--bad) 12%, transparent); }
    .chh-del:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 1px; }
    .chh-none { margin: 0; color: var(--muted); }
    .chh-main { display: grid; grid-template-rows: auto minmax(0, 1fr); gap: var(--space-2); }
    .chh-head { display: flex; align-items: center; gap: var(--space-3); min-width: 0; }
    .chh-name { margin: 0; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--text-md); }
    .chh-toggle { display: none; align-items: center; gap: var(--space-1-5); }
    @container (max-width: 640px) {
      .chh { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); height: auto; }
      .chh-main { height: var(--chh-h, 36rem); }
      .chh:not(.is-open) .chh-side { display: none; }
      .chh-side { max-height: 16rem; }
      .chh-toggle { display: inline-flex; }
    }
  `,
})
export class ChatHistoryComponent {
  readonly sessions = model<readonly ChatSession[]>(sampleChatSessions());
  readonly assist = input<ChatAssist | null>(null);
  readonly suggestions = input<readonly string[]>(SAMPLE_CHAT_SUGGESTIONS);
  readonly height = input('36rem');
  readonly activity = output<ChatActivity>();

  private readonly confirm = inject(ConfirmService);

  protected readonly activeId = signal(this.sessions()[0]?.id ?? this.create().id);
  protected readonly historyOpen = signal(false);

  protected readonly groups = computed(() => groupSessionsByDay(this.sessions()));
  protected readonly active = computed(() => this.sessions().find((session) => session.id === this.activeId()) ?? this.sessions()[0]);
  protected readonly copy = computed(
    () =>
      (localeSignal(),
      {
        history: t('chatHistory'),
        toggle: t('chatHistoryToggle'),
        newChat: t('chatNew'),
        delete: t('chatDelete'),
        deleteAsk: t('chatDeleteAsk'),
        none: t('chatNoHistory'),
        group: { today: t('chatToday'), yesterday: t('chatYesterday'), earlier: t('chatEarlier') },
      }),
  );

  protected time(at: string): string {
    return formatRelativeTime(at);
  }

  protected open(id: string): void {
    this.activeId.set(id);
    this.historyOpen.set(false);
  }

  protected newChat(): void {
    const current = this.active();
    if (current && current.messages.length === 0) {
      this.historyOpen.set(false);
      return;
    }
    this.activeId.set(this.create().id);
    this.historyOpen.set(false);
  }

  protected onMessages(messages: readonly ChatMessage[]): void {
    const current = this.active();
    if (!current) return;
    const first = messages.find((message) => message.role === 'user');
    const untitled = current.title === t('chatNew') || current.messages.length === 0;
    this.sessions.update((list) =>
      upsertSession(list, {
        ...current,
        messages,
        title: untitled && first ? sessionTitle(first.text) : current.title,
        // A chat moves up the list when a message is added, not on every letter of a reply.
        updatedAt: messages.length !== current.messages.length ? new Date().toISOString() : current.updatedAt,
      }),
    );
  }

  protected async remove(session: ChatSession): Promise<void> {
    const ok = await this.confirm.ask({
      title: this.copy().delete,
      message: this.copy().deleteAsk.replace('{title}', session.title),
      confirmLabel: this.copy().delete,
    });
    if (!ok) return;
    const next = sessionAfterRemoval(this.sessions(), session.id);
    this.sessions.update((list) => removeSession(list, session.id));
    if (this.activeId() === session.id) this.activeId.set(next ?? this.create().id);
  }

  /** Adds an empty chat at the top of the list. */
  private create(): ChatSession {
    const session: ChatSession = {
      id: `chat-s${nextSessionId++}`,
      title: t('chatNew'),
      updatedAt: new Date().toISOString(),
      messages: [],
    };
    this.sessions.update((list) => upsertSession(list, session));
    return session;
  }
}
