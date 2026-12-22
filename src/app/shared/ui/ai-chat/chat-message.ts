import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, input, output, signal, untracked } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { ListGlyphComponent } from '../list/list-glyph';
import { PersonAvatarComponent } from '../person-avatar/person-avatar';
import { formatRelativeTime } from '../relative-time';
import { chatBlocks, type ChatActionId, type ChatMessage } from './ai-chat-model';
import { ChatActionsComponent, type ChatActionEvent } from './chat-actions';

/**
 * One message of a chat. A prompt sits on the right in a tinted bubble, a reply on the left under a sparkle badge as
 * plain text (paragraphs and bullet lists, never HTML). The name, the time ("20 minutes ago") and "edited" sit above;
 * the action row (`actions`) appears under it once a reply has finished. With `editing` a prompt turns into a box with
 * Save and Cancel: Esc cancels, Ctrl+Enter saves.
 */
@Component({
  selector: 'app-chat-message',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent, PersonAvatarComponent, ChatActionsComponent],
  template: `
    <article class="cm" [class.is-user]="isUser()" [class.ui-rise]="animate()" [style.--i]="index()" [attr.aria-label]="who() + ', ' + when()">
      @if (isUser()) {
        <app-person-avatar [name]="who()" size="sm" />
      } @else {
        <span class="cm-badge" aria-hidden="true"><app-list-glyph name="sparkle" [filled]="true" /></span>
      }
      <div class="cm-col">
        <header class="cm-meta">
          <strong>{{ who() }}</strong>
          @if (showTime()) {
            <time [attr.datetime]="message().at">{{ when() }}</time>
          }
          @if (message().edited) {
            <span class="cm-edited">{{ copy().edited }}</span>
          }
        </header>

        @if (editing()) {
          <div class="cm-edit ui-pop">
            <label class="ui-visually-hidden" [attr.for]="editId">{{ copy().edit }}</label>
            <textarea
              class="e-input"
              rows="3"
              [id]="editId"
              [value]="draft()"
              (input)="onDraft($event)"
              (keydown)="onEditKey($event)"
            ></textarea>
            <div class="cm-edit-foot">
              <button type="button" class="e-btn ui-press" (click)="editCancelled.emit()">{{ copy().cancel }}</button>
              <button type="button" class="e-btn e-primary ui-press" [disabled]="!draft().trim()" (click)="save()">{{ copy().save }}</button>
            </div>
          </div>
        } @else {
          <div class="cm-bubble">
            @if (message().image; as image) {
              <img class="cm-image ui-pop" [src]="image.url" [alt]="image.alt" />
            }
            @for (block of blocks(); track $index) {
              @if (block.type === 'p') {
                <p>{{ block.text }}</p>
              } @else {
                <ul>
                  @for (item of block.items; track $index) {
                    <li>{{ item }}</li>
                  }
                </ul>
              }
            }
            @if (message().streaming) {
              <span class="cm-caret" aria-hidden="true"></span>
            }
          </div>
          @if (actions().length && !message().streaming) {
            <app-chat-actions class="ui-fade" [message]="message()" [show]="actions()" (action)="action.emit($event)" (copyFailed)="copyFailed.emit()" />
          }
        }
      </div>
    </article>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .cm { display: flex; align-items: flex-start; gap: var(--space-2-5); min-width: 0; }
    .cm.is-user { flex-direction: row-reverse; }
    .cm > app-person-avatar { flex: none; }
    .cm-badge {
      display: inline-grid;
      place-items: center;
      flex: none;
      width: 32px;
      height: 32px;
      border-radius: var(--radius-pill);
      background: linear-gradient(135deg, var(--primary-bright), color-mix(in srgb, var(--primary-bright) 40%, var(--ink)));
      color: var(--on-primary, var(--ink));
    }
    .cm-col { display: grid; gap: var(--space-1); min-width: 0; flex: 0 1 42rem; }
    .cm.is-user .cm-col { justify-items: end; }
    .cm-meta { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); font-size: var(--text-sm); }
    .cm-meta time, .cm-edited { color: var(--muted); font-size: var(--text-xs); }
    .cm-bubble { display: grid; gap: var(--space-2); min-width: 0; line-height: 1.7; overflow-wrap: anywhere; }
    .cm-bubble p { margin: 0; }
    .cm-bubble ul { display: grid; gap: var(--space-1-5); margin: 0; padding-inline-start: var(--space-5); }
    .cm.is-user .cm-bubble {
      padding: var(--space-2) var(--space-3-5);
      border-radius: var(--radius-lg) var(--radius-xs) var(--radius-lg) var(--radius-lg);
      background: color-mix(in srgb, var(--primary-bright) 22%, transparent);
    }
    .cm-image { display: block; max-width: min(100%, 16rem); max-height: 12rem; border-radius: var(--radius-md); object-fit: cover; }
    .cm-caret { display: inline-block; width: 2px; height: 1.1em; margin-inline-start: 2px; background: var(--primary-bright); vertical-align: text-bottom; }
    .cm-edit { display: grid; gap: var(--space-2); width: min(100%, 32rem); }
    .cm-edit textarea { width: 100%; resize: vertical; }
    .cm-edit-foot { display: flex; justify-content: flex-end; gap: var(--space-2); }
  `,
})
export class ChatMessageComponent {
  readonly message = input.required<ChatMessage>();
  readonly actions = input<readonly ChatActionId[]>([]);
  readonly showTime = input(true);
  readonly editing = input(false);
  /** Position in the list, for the staggered rise-in. */
  readonly index = input(0);
  /** Play the rise-in. Off for messages that were already there. */
  readonly animate = input(true);
  readonly userName = input('');
  readonly aiName = input('');

  readonly action = output<ChatActionEvent>();
  readonly copyFailed = output<void>();
  readonly editSaved = output<string>();
  readonly editCancelled = output<void>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly editId = `cm-edit-${Math.random().toString(36).slice(2, 8)}`;
  protected readonly draft = signal('');

  protected readonly isUser = computed(() => this.message().role === 'user');
  protected readonly blocks = computed(() => chatBlocks(this.message().text));
  protected readonly copy = computed(
    () =>
      (localeSignal(),
      {
        you: t('chatYou'),
        ai: t('chatAiName'),
        edited: t('chatEdited'),
        edit: t('chatEdit'),
        save: t('chatEditSave'),
        cancel: t('chatEditCancel'),
      }),
  );
  protected readonly who = computed(() => (this.isUser() ? this.userName() || this.copy().you : this.aiName() || this.copy().ai));
  protected readonly when = computed(() => (localeSignal(), formatRelativeTime(this.message().at)));

  constructor() {
    effect(() => {
      if (!this.editing()) return;
      untracked(() => {
        this.draft.set(this.message().text);
        queueMicrotask(() => setTimeout(() => this.host.nativeElement.querySelector<HTMLTextAreaElement>('textarea')?.focus(), 0));
      });
    });
  }

  protected onDraft(event: Event): void {
    this.draft.set((event.target as HTMLTextAreaElement).value);
  }

  protected onEditKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.stopPropagation();
      this.editCancelled.emit();
    } else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.isComposing) {
      event.preventDefault();
      this.save();
    }
  }

  protected save(): void {
    if (this.draft().trim()) this.editSaved.emit(this.draft());
  }
}
