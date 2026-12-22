import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { ListGlyphComponent, type ListGlyphName } from '../list/list-glyph';
import type { ChatActionId, ChatMessage } from './ai-chat-model';

export interface ChatActionEvent {
  id: ChatActionId;
  message: ChatMessage;
}

const ORDER: readonly ChatActionId[] = ['like', 'dislike', 'edit', 'copy', 'share', 'download', 'regenerate'];

const GLYPH: Record<ChatActionId, ListGlyphName> = {
  like: 'thumbUp',
  dislike: 'thumbDown',
  edit: 'edit',
  copy: 'copy',
  share: 'share',
  download: 'download',
  regenerate: 'refresh',
};

/** Copies text. False when the browser refuses (no permission, or an insecure page). */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * The row of small buttons under a message: like, dislike, edit, copy, share, download, regenerate. `show` says which
 * appear, always in the same order. Each button carries a text label (also its tooltip), like and dislike use
 * `aria-pressed`, and a successful copy turns the icon into a check for a moment. The row only reports what was
 * pressed (`action`); copy is the one thing it does itself, so it can show the check.
 */
@Component({
  selector: 'app-chat-actions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent],
  template: `
    <div class="ca" role="group" [attr.aria-label]="copy().group">
      @for (id of visible(); track id) {
        <button
          type="button"
          class="ca-btn ui-motion ui-press"
          [class.is-on]="pressed(id)"
          [class.is-done]="id === 'copy' && copied()"
          [attr.aria-pressed]="isToggle(id) ? pressed(id) : null"
          [attr.aria-label]="label(id)"
          [attr.title]="label(id)"
          (click)="press(id)"
        >
          @if (pressed(id)) {
            <span class="ui-pop"><app-list-glyph [name]="glyph(id)" [filled]="true" /></span>
          } @else {
            <app-list-glyph [name]="id === 'copy' && copied() ? 'check' : glyph(id)" />
          }
        </button>
      }
      <span class="ui-visually-hidden" role="status">{{ copied() ? copy().copied : '' }}</span>
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .ca { display: flex; flex-wrap: wrap; gap: var(--space-0-5); }
    .ca-btn {
      display: inline-grid;
      place-items: center;
      width: 2rem;
      height: 2rem;
      border: 0;
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--muted);
      font-size: var(--text-md);
      cursor: pointer;
    }
    .ca-btn:hover { color: var(--ink); background: color-mix(in srgb, var(--primary-bright) 12%, transparent); }
    .ca-btn:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 1px; }
    .ca-btn.is-on { color: var(--primary-bright); }
    .ca-btn.is-done { color: var(--good); }
    .ca-btn span { display: inline-flex; }
  `,
})
export class ChatActionsComponent {
  readonly message = input.required<ChatMessage>();
  readonly show = input<readonly ChatActionId[]>([]);
  readonly action = output<ChatActionEvent>();
  /** The browser refused to copy. The page can tell the person. */
  readonly copyFailed = output<void>();

  private readonly destroyRef = inject(DestroyRef);
  private timer: ReturnType<typeof setTimeout> | undefined;
  protected readonly copied = signal(false);

  protected readonly visible = computed(() => ORDER.filter((id) => this.show().includes(id)));
  protected readonly copy = computed(
    () =>
      (localeSignal(),
      {
        group: t('chatTools'),
        copied: t('chatCopied'),
        like: t('chatLike'),
        dislike: t('chatDislike'),
        edit: t('chatEdit'),
        copy: t('chatCopy'),
        share: t('chatShare'),
        download: t('chatDownload'),
        regenerate: t('chatRegenerate'),
      }),
  );

  constructor() {
    this.destroyRef.onDestroy(() => clearTimeout(this.timer));
  }

  protected glyph(id: ChatActionId): ListGlyphName {
    return GLYPH[id];
  }

  protected label(id: ChatActionId): string {
    return id === 'copy' && this.copied() ? this.copy().copied : this.copy()[id];
  }

  protected isToggle(id: ChatActionId): boolean {
    return id === 'like' || id === 'dislike';
  }

  protected pressed(id: ChatActionId): boolean {
    const feedback = this.message().feedback;
    return (id === 'like' && feedback === 'up') || (id === 'dislike' && feedback === 'down');
  }

  protected async press(id: ChatActionId): Promise<void> {
    if (id === 'copy') {
      if (await copyText(this.message().text)) {
        this.copied.set(true);
        clearTimeout(this.timer);
        this.timer = setTimeout(() => this.copied.set(false), 1500);
        this.action.emit({ id, message: this.message() });
      } else {
        this.copyFailed.emit();
      }
      return;
    }
    this.action.emit({ id, message: this.message() });
  }
}
