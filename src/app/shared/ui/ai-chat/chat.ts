import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import type { Subscription } from 'rxjs';
import { localeSignal, t } from '../../../core/i18n';
import { saveBlob } from '../../../core/file-download';
import { ShellNotice } from '../../../core/shell-notice';
import { prefersReducedMotion } from '../../motion/count-up';
import { SfAiMockService } from '../../sf/sf-ai-mock/sf-ai-mock';
import { ListGlyphComponent } from '../list/list-glyph';
import {
  appendMessage,
  canRegenerate,
  editUserMessage,
  lastAiIndex,
  lastUserMessage,
  patchChatMessage,
  setFeedback,
  transcriptText,
  withoutTrailingReplies,
  type ChatActionId,
  type ChatAssist,
  type ChatImage,
  type ChatMessage,
} from './ai-chat-model';
import { createSampleAssist } from './ai-chat-samples';
import { ChatComposerComponent, type ChatSubmit } from './chat-composer';
import { copyText, type ChatActionEvent } from './chat-actions';
import { ChatMessageComponent } from './chat-message';

export type ChatToolId = 'regenerate' | 'download';

export type ChatActivityType =
  | 'send'
  | 'stop'
  | 'regenerate'
  | 'edit'
  | 'copy'
  | 'like'
  | 'dislike'
  | 'share'
  | 'download'
  | 'download-chat';

/** What happened in the chat, so a page can log it or send it on. `detail` is the text involved, when there is one. */
export interface ChatActivity {
  type: ChatActivityType;
  detail?: string;
}

const USER_DEFAULT: readonly ChatActionId[] = ['edit', 'copy'];
const REPLY_DEFAULT: readonly ChatActionId[] = ['like', 'dislike', 'copy', 'share', 'download'];

let nextChatId = 1;

/**
 * A whole conversation: the thread of messages, a box to type in, and what a person can do with each message. A prompt
 * is sent to `assist`, which writes the reply as it goes. The reply shows "thinking", then types out (all at once when
 * the person asked for less motion), and its action row appears when it is done. Stop ends a reply early and keeps what
 * was written. Editing a prompt sends it again and drops the replies after it. `tools` adds Regenerate and Download chat
 * above the box. `messages` is two-way so a page can keep or save the conversation.
 */
@Component({
  selector: 'app-chat',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.height]': 'height()' },
  imports: [ListGlyphComponent, ChatMessageComponent, ChatComposerComponent],
  template: `
    <div class="ch">
      <div
        #thread
        class="ch-thread"
        role="log"
        aria-live="off"
        tabindex="0"
        [attr.aria-label]="copy().thread"
        [attr.aria-busy]="busy()"
        (scroll)="onScroll()"
      >
        @if (messages().length === 0 && !busy()) {
          <div class="ch-empty ui-fade">
            <span class="ch-empty-icon" aria-hidden="true"><app-list-glyph name="sparkle" [filled]="true" /></span>
            <h3 class="ch-empty-title">{{ copy().emptyTitle }}</h3>
            <p class="ch-empty-lead">{{ copy().emptyLead }}</p>
            @if (suggestions().length) {
              <ul class="ch-chips">
                @for (text of suggestions(); track text; let i = $index) {
                  <li class="ui-rise" [style.--i]="i">
                    <button type="button" class="ch-chip ui-motion ui-press" (click)="submit({ text: text, image: null })">{{ text }}</button>
                  </li>
                }
              </ul>
            }
          </div>
        } @else {
          <div class="ch-list">
            @for (m of messages(); track m.id; let i = $index) {
              <app-chat-message
                [message]="m"
                [index]="i"
                [showTime]="showTime()"
                [actions]="actionsFor(m)"
                [editing]="editingId() === m.id"
                [userName]="userName()"
                [aiName]="aiName()"
                (action)="onAction($event)"
                (copyFailed)="onCopyFailed()"
                (editSaved)="onEditSaved(m.id, $event)"
                (editCancelled)="editingId.set(null)"
              />
            }
            @if (phase() === 'thinking') {
              <div class="ch-thinking ui-pop" role="status">
                <span class="ch-badge" aria-hidden="true"><app-list-glyph name="sparkle" [filled]="true" /></span>
                <span class="ch-thinking-text">{{ copy().thinking }}</span>
                <span class="ch-dots" aria-hidden="true">
                  <i class="ui-rise" style="--i: 0"></i><i class="ui-rise" style="--i: 1"></i><i class="ui-rise" style="--i: 2"></i>
                </span>
              </div>
            }
          </div>
        }
      </div>
      <span class="ui-visually-hidden" role="status">{{ announce() }}</span>

      @if (tools().length) {
        <div class="ch-tools" role="toolbar" [attr.aria-label]="copy().tools">
          @if (tools().includes('regenerate')) {
            <button type="button" class="e-btn ch-tool ui-press" [disabled]="!canRegen()" (click)="regenerate()">
              <app-list-glyph name="refresh" />{{ copy().regenerate }}
            </button>
          }
          @if (tools().includes('download')) {
            <button type="button" class="e-btn ch-tool ui-press" [disabled]="messages().length === 0" (click)="downloadChat()">
              <app-list-glyph name="download" />{{ copy().downloadChat }}
            </button>
          }
        </div>
      }

      <app-chat-composer [busy]="busy()" [allowImage]="allowImage()" [placeholder]="placeholder()" (submitted)="submit($event)" (stopped)="stop()" />
      @if (note()) {
        <p class="ch-note">{{ copy().note }}</p>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .ch { display: grid; grid-template-rows: minmax(0, 1fr); grid-auto-rows: auto; gap: var(--space-2-5); height: 100%; min-height: 0; }
    .ch-thread { min-height: 0; padding: var(--space-1); overflow-y: auto; overscroll-behavior: contain; scrollbar-gutter: stable; }
    .ch-thread:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; border-radius: var(--radius-md); }
    .ch-list { display: grid; gap: var(--space-4); }
    .ch-empty { display: grid; justify-items: center; align-content: center; gap: var(--space-2); min-height: 100%; padding: var(--space-4); text-align: center; }
    .ch-empty-icon {
      display: inline-grid;
      place-items: center;
      width: 56px;
      height: 56px;
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--primary-bright) 16%, transparent);
      color: var(--primary-bright);
      font-size: var(--text-xl);
    }
    .ch-empty-title { margin: 0; font-size: var(--text-lg); }
    .ch-empty-lead { margin: 0; max-width: 28rem; color: var(--muted); }
    .ch-chips { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-2); margin: var(--space-2) 0 0; padding: 0; list-style: none; }
    .ch-chip {
      padding: var(--space-1-5) var(--space-3-5);
      border: 1px solid var(--line);
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--ink);
      font: inherit;
      font-size: var(--text-sm);
      cursor: pointer;
    }
    .ch-chip:hover { border-color: var(--primary-bright); background: color-mix(in srgb, var(--primary-bright) 10%, transparent); }
    .ch-chip:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .ch-thinking { display: flex; align-items: center; gap: var(--space-2-5); color: var(--muted); }
    .ch-badge {
      display: inline-grid;
      place-items: center;
      flex: none;
      width: 32px;
      height: 32px;
      border-radius: var(--radius-pill);
      background: linear-gradient(135deg, var(--primary-bright), color-mix(in srgb, var(--primary-bright) 40%, var(--ink)));
      color: var(--on-primary, var(--ink));
    }
    .ch-dots { display: inline-flex; gap: var(--space-1); }
    .ch-dots i { width: 6px; height: 6px; border-radius: var(--radius-pill); background: var(--primary-bright); }
    .ch-tools { display: flex; flex-wrap: wrap; gap: var(--space-2); }
    .ch-tool { display: inline-flex; align-items: center; gap: var(--space-1-5); }
    .ch-note { margin: 0; color: var(--muted); font-size: var(--text-xs); text-align: center; }
  `,
})
export class ChatComponent {
  readonly messages = model<readonly ChatMessage[]>([]);
  /** Writes the reply to a prompt. Without it, a local sample answer is used. */
  readonly assist = input<ChatAssist | null>(null);
  /** Buttons under each of the person's own messages. */
  readonly userActions = input<readonly ChatActionId[]>(USER_DEFAULT);
  /** Buttons under each reply. `regenerate` shows on the last reply only. */
  readonly replyActions = input<readonly ChatActionId[]>(REPLY_DEFAULT);
  /** Buttons above the box. */
  readonly tools = input<readonly ChatToolId[]>([]);
  /** Topics shown on the empty chat as buttons that ask for them. */
  readonly suggestions = input<readonly string[]>([]);
  readonly allowImage = input(false);
  readonly showTime = input(true);
  readonly note = input(false);
  readonly placeholder = input('');
  readonly userName = input('');
  readonly aiName = input('');
  /** Height of the whole block. Any CSS length, `100%` to fill the parent. */
  readonly height = input('32rem');

  readonly activity = output<ChatActivity>();

  private readonly defaultAssist = createSampleAssist(inject(SfAiMockService));
  private readonly notice = inject(ShellNotice);
  private readonly destroyRef = inject(DestroyRef);
  private readonly thread = viewChild<ElementRef<HTMLElement>>('thread');
  private readonly composer = viewChild(ChatComposerComponent);
  private sub: Subscription | undefined;
  private stick = true;
  private currentReplyId: string | null = null;

  protected readonly phase = signal<'idle' | 'thinking' | 'streaming'>('idle');
  protected readonly editingId = signal<string | null>(null);
  protected readonly announce = signal('');

  protected readonly busy = computed(() => this.phase() !== 'idle');
  protected readonly canRegen = computed(() => canRegenerate(this.messages(), this.busy()));
  protected readonly replyWithoutRegenerate = computed(() => this.replyActions().filter((id) => id !== 'regenerate'));
  protected readonly lastAiId = computed(() => {
    const list = this.messages();
    return list[lastAiIndex(list)]?.id ?? null;
  });
  protected readonly copy = computed(
    () =>
      (localeSignal(),
      {
        thread: t('chatThread'),
        thinking: t('chatThinking'),
        emptyTitle: t('chatEmptyTitle'),
        emptyLead: t('chatEmptyLead'),
        tools: t('chatTools'),
        regenerate: t('chatRegenerate'),
        downloadChat: t('chatDownloadChat'),
        note: t('chatNote'),
        replied: t('chatReplied'),
        you: t('chatYou'),
        ai: t('chatAiName'),
      }),
  );

  constructor() {
    // Keep the newest message in view while the reader is at the bottom; leave them alone once they scroll up.
    effect(() => {
      this.messages();
      this.phase();
      untracked(() => this.scrollSoon());
    });
    this.destroyRef.onDestroy(() => {
      this.sub?.unsubscribe();
      for (const message of this.messages()) {
        if (message.image?.url.startsWith('blob:')) URL.revokeObjectURL(message.image.url);
      }
    });
  }

  focusComposer(): void {
    this.composer()?.focus();
  }

  /** Sends a prompt as if it was typed. */
  protected submit(entry: ChatSubmit): void {
    const text = entry.text.trim();
    if (!text) return;
    const message: ChatMessage = { id: `chat-u${nextChatId++}`, role: 'user', text, at: new Date().toISOString(), image: entry.image };
    this.messages.update((list) => appendMessage(list, message));
    this.stick = true;
    this.activity.emit({ type: 'send', detail: text });
    this.run(text, entry.image);
  }

  protected stop(): void {
    if (!this.busy()) return;
    this.end();
    this.activity.emit({ type: 'stop' });
  }

  protected regenerate(): void {
    if (!this.canRegen()) return;
    const trimmed = withoutTrailingReplies(this.messages());
    const prompt = lastUserMessage(trimmed);
    if (!prompt) return;
    this.messages.set(trimmed);
    this.stick = true;
    this.activity.emit({ type: 'regenerate', detail: prompt.text });
    this.run(prompt.text, prompt.image ?? null);
  }

  protected actionsFor(message: ChatMessage): readonly ChatActionId[] {
    if (message.role === 'user') return this.userActions();
    if (message.id === this.lastAiId() && this.canRegen()) return this.replyActions();
    return this.replyWithoutRegenerate();
  }

  protected async onAction(event: ChatActionEvent): Promise<void> {
    const { id, message } = event;
    switch (id) {
      case 'like':
      case 'dislike':
        this.messages.update((list) => setFeedback(list, message.id, id === 'like' ? 'up' : 'down'));
        this.activity.emit({ type: id, detail: message.text });
        break;
      case 'edit':
        this.editingId.set(message.id);
        this.activity.emit({ type: 'edit', detail: message.text });
        break;
      case 'copy':
        this.activity.emit({ type: 'copy', detail: message.text });
        break;
      case 'share':
        if (await copyText(`${this.aiLabel()}: ${message.text}`)) this.notice.success(t('chatShared'));
        else this.onCopyFailed();
        this.activity.emit({ type: 'share', detail: message.text });
        break;
      case 'download':
        this.saveText(message.text, 'ai-reply.txt');
        this.activity.emit({ type: 'download', detail: message.text });
        break;
      case 'regenerate':
        this.regenerate();
        break;
    }
  }

  protected onCopyFailed(): void {
    this.notice.warning(t('chatCopyFail'));
  }

  protected onEditSaved(id: string, text: string): void {
    const current = this.messages();
    const next = editUserMessage(current, id, text);
    this.editingId.set(null);
    if (next === current) return;
    const edited = next[next.length - 1];
    this.messages.set(next);
    this.stick = true;
    this.activity.emit({ type: 'edit', detail: edited.text });
    this.run(edited.text, edited.image ?? null);
  }

  protected downloadChat(): void {
    const text = transcriptText(this.messages(), { you: this.userLabel(), ai: this.aiLabel() }, localeSignal());
    this.saveText(text, 'chat.txt');
    this.activity.emit({ type: 'download-chat' });
  }

  protected onScroll(): void {
    const el = this.thread()?.nativeElement;
    if (el) this.stick = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
  }

  private run(prompt: string, image: ChatImage | null): void {
    this.end();
    this.announce.set('');
    this.phase.set('thinking');
    const id = `chat-a${nextChatId++}`;
    let created = false;
    const write = (text: string, streaming: boolean) => {
      if (!created) {
        created = true;
        this.messages.update((list) => appendMessage(list, { id, role: 'ai', text, at: new Date().toISOString(), streaming }));
        this.phase.set('streaming');
      } else {
        this.messages.update((list) => patchChatMessage(list, id, { text, streaming }));
      }
    };
    this.sub = (this.assist() ?? this.defaultAssist)(prompt, image).subscribe({
      next: (chunk) => write(chunk.text, !chunk.final),
      complete: () => {
        if (created) this.messages.update((list) => patchChatMessage(list, id, { streaming: false }));
        this.phase.set('idle');
        this.announce.set(this.copy().replied);
      },
      error: () => {
        if (created) this.messages.update((list) => patchChatMessage(list, id, { streaming: false }));
        this.phase.set('idle');
        this.notice.error(t('chatError'));
      },
    });
    // The reply being written is the one to end if Stop is pressed.
    this.currentReplyId = id;
  }

  /** Ends the reply in progress. What was written stays. */
  private end(): void {
    this.sub?.unsubscribe();
    this.sub = undefined;
    const id = this.currentReplyId;
    if (id && this.messages().some((message) => message.id === id && message.streaming)) {
      this.messages.update((list) => patchChatMessage(list, id, { streaming: false }));
    }
    this.currentReplyId = null;
    this.phase.set('idle');
  }

  private saveText(text: string, fileName: string): void {
    saveBlob(new Blob(['\uFEFF', text], { type: 'text/plain;charset=utf-8' }), fileName);
    this.notice.success(t('downloadDone'));
  }

  private userLabel(): string {
    return this.userName() || this.copy().you;
  }

  private aiLabel(): string {
    return this.aiName() || this.copy().ai;
  }

  private scrollSoon(): void {
    if (!this.stick) return;
    requestAnimationFrame(() => {
      const el = this.thread()?.nativeElement;
      if (!el) return;
      const smooth = !prefersReducedMotion() && this.phase() !== 'streaming';
      el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
    });
  }
}
