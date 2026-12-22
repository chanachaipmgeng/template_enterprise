import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, input, model, output, untracked, viewChild } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { ListGlyphComponent } from '../../list/list-glyph';
import type { ChatAssist, ChatMessage } from '../ai-chat-model';
import { SAMPLE_CHAT_SUGGESTIONS } from '../ai-chat-samples';
import { ChatComponent, type ChatActivity } from '../chat';

let nextPanelId = 1;

/**
 * A small assistant that opens from a button in the corner. The panel pops in above the button (and fades out), Esc or
 * the close button shuts it and puts focus back on the button, and opening it puts focus in the box. By default it sits
 * in the corner of the block it is placed in; `fixed` pins it to the corner of the window instead, for a real page.
 * It is not modal: the page behind stays usable.
 */
@Component({
  selector: 'app-chat-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.is-fixed]': 'fixed()' },
  imports: [ChatComponent, ListGlyphComponent],
  template: `
    @if (open()) {
      <section
        class="cp ui-panel ui-pop"
        animate.leave="ui-leave"
        role="dialog"
        aria-modal="false"
        [id]="panelId"
        [attr.aria-label]="copy().name"
        (keydown.escape)="close()"
      >
        <header class="cp-head">
          <span class="cp-badge" aria-hidden="true"><app-list-glyph name="sparkle" [filled]="true" /></span>
          <strong class="cp-title">{{ copy().name }}</strong>
          <button type="button" class="cp-x ui-motion ui-press" [attr.aria-label]="copy().close" [attr.title]="copy().close" (click)="close()">
            <app-list-glyph name="close" />
          </button>
        </header>
        <div class="cp-body">
          <app-chat
            height="100%"
            [(messages)]="messages"
            [assist]="assist()"
            [suggestions]="suggestions()"
            [userActions]="[]"
            [replyActions]="replyActions"
            [showTime]="false"
            [placeholder]="copy().placeholder"
            (activity)="activity.emit($event)"
          />
        </div>
      </section>
    }
    <button
      #fab
      type="button"
      class="e-btn e-primary cp-fab ui-press"
      [attr.aria-expanded]="open()"
      [attr.aria-controls]="open() ? panelId : null"
      (click)="open.set(!open())"
    >
      <app-list-glyph [name]="open() ? 'close' : 'sparkle'" [filled]="!open()" />{{ open() ? copy().close : copy().open }}
    </button>
  `,
  styles: `
    :host { position: relative; display: block; min-width: 0; min-height: 34rem; }
    :host(.is-fixed) { position: fixed; inset: auto var(--space-5) var(--space-5) auto; z-index: var(--z-float); min-height: 0; width: 0; height: 0; }
    .cp-fab { position: absolute; inset-inline-end: 0; bottom: 0; display: inline-flex; align-items: center; gap: var(--space-1-5); border-radius: var(--radius-pill); }
    .cp {
      --panel-pad: var(--space-3);
      position: absolute;
      inset-inline-end: 0;
      bottom: calc(var(--space-9) + var(--space-2));
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      width: min(24rem, 100%);
      height: min(31rem, calc(100% - 4rem));
      min-height: 20rem;
      transform-origin: bottom right;
    }
    :host(.is-fixed) .cp-fab { inset-inline-end: 0; bottom: 0; }
    :host(.is-fixed) .cp { width: min(24rem, calc(100vw - var(--space-10))); height: min(31rem, calc(100vh - 8rem)); }
    .cp-head { display: flex; align-items: center; gap: var(--space-2); }
    .cp-badge {
      display: inline-grid;
      place-items: center;
      width: 28px;
      height: 28px;
      border-radius: var(--radius-pill);
      background: linear-gradient(135deg, var(--primary-bright), color-mix(in srgb, var(--primary-bright) 40%, var(--ink)));
      color: var(--on-primary, var(--ink));
    }
    .cp-title { flex: 1; min-width: 0; }
    .cp-x {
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
    .cp-x:hover { color: var(--ink); background: color-mix(in srgb, var(--primary-bright) 12%, transparent); }
    .cp-x:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 1px; }
    .cp-body { flex: 1; min-height: 0; }
  `,
})
export class ChatPanelComponent {
  readonly open = model(false);
  readonly messages = model<readonly ChatMessage[]>([]);
  readonly assist = input<ChatAssist | null>(null);
  readonly suggestions = input<readonly string[]>(SAMPLE_CHAT_SUGGESTIONS.slice(0, 2));
  /** Pin the button and the panel to the corner of the window. */
  readonly fixed = input(false);
  readonly activity = output<ChatActivity>();

  private readonly fab = viewChild<ElementRef<HTMLButtonElement>>('fab');
  private readonly chat = viewChild(ChatComponent);
  private wasOpen = false;

  protected readonly panelId = `cp-${nextPanelId++}`;
  protected readonly replyActions = ['copy', 'like', 'dislike'] as const;
  protected readonly copy = computed(
    () => (localeSignal(), { name: t('chatAiName'), open: t('chatOpenPanel'), close: t('chatClosePanel'), placeholder: t('chatPlaceholderShort') }),
  );

  constructor() {
    // Opening moves focus into the box; closing (by Esc or the close button) hands it back to the button.
    effect(() => {
      const open = this.open();
      const chat = this.chat();
      untracked(() => {
        if (open && chat && !this.wasOpen) {
          this.wasOpen = true;
          setTimeout(() => chat.focusComposer(), 0);
        } else if (!open) {
          this.wasOpen = false;
        }
      });
    });
  }

  protected close(): void {
    this.open.set(false);
    this.fab()?.nativeElement.focus();
  }
}
