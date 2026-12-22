import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { ShellNotice } from '../../../../core/shell-notice';
import { copyText } from '../../ai-chat/chat-actions';
import { CardMediaComponent } from '../../content-card/card-media';
import { headingLevel } from '../../content-card/card-model';
import { ListGlyphComponent } from '../../list/list-glyph';
import { fillText, type PromptCardItem } from '../ai-prompt-card-model';
import { PROMPT_VISUAL } from '../ai-prompt-card-samples';
import { PromptCardGridComponent } from '../prompt-card-grid';
import { PromptCardComponent } from '../prompt-card';

/**
 * Prompt cards with a cover: a tinted picture area with a large icon, then a title, a few lines of the prompt and two
 * buttons, "Use this prompt" (reports it through `used`) and "Copy" (puts the prompt on the clipboard and tells the person
 * whether it worked). The cover is drawn from a tone and an icon, never a remote image, and is hidden from screen readers
 * because the title names the card. `disabled`, `loading` and an empty `items` behave as on the other blocks.
 */
@Component({
  selector: 'app-prompt-card-visual',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PromptCardGridComponent, PromptCardComponent, CardMediaComponent, ListGlyphComponent],
  template: `
    <app-prompt-card-grid
      min="18rem"
      [label]="label() || copy().group"
      [loading]="loading()"
      [empty]="items().length === 0"
      [emptyLabel]="copy().empty"
      [skeletons]="2"
    >
      @for (item of items(); track item.id; let i = $index) {
        <app-prompt-card [index]="i" [disabled]="disabled()">
          <article class="pv" [attr.aria-label]="item.title">
            <app-card-media [glyph]="item.glyph" [tone]="item.tone ?? 'primary'" ratio="16 / 9" [inset]="true" />
            <div class="pv-body">
              <div class="pv-title" role="heading" [attr.aria-level]="aria()">{{ item.title }}</div>
              <p class="pv-text">{{ item.text }}</p>
              <div class="pv-foot">
                <button
                  type="button"
                  class="e-btn e-primary ui-press"
                  [attr.aria-label]="fill(copy().useNamed, { title: item.title })"
                  [disabled]="disabled()"
                  (click)="use(item)"
                >
                  {{ copy().use }}
                </button>
                <button
                  type="button"
                  class="e-btn e-outline ui-press pv-copy"
                  [attr.aria-label]="fill(copy().copyNamed, { title: item.title })"
                  [disabled]="disabled()"
                  (click)="copyPrompt(item)"
                >
                  <app-list-glyph [name]="copiedId() === item.id ? 'check' : 'copy'" />{{ copiedId() === item.id ? copy().copied : copy().copy }}
                </button>
              </div>
            </div>
          </article>
        </app-prompt-card>
      }
    </app-prompt-card-grid>
    <span class="ui-visually-hidden" role="status" aria-live="polite">{{ status() }}</span>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .pv { display: flex; flex-direction: column; min-width: 0; height: 100%; }
    .pv-body { display: flex; flex: 1 1 auto; flex-direction: column; gap: var(--space-2); min-width: 0; padding: var(--space-3) var(--space-4) var(--space-4); }
    .pv-title { color: var(--ink); font-size: var(--text-lg); font-weight: 700; line-height: var(--leading-snug); overflow-wrap: anywhere; }
    .pv-text { display: -webkit-box; margin: 0; overflow: hidden; color: var(--muted); font-size: var(--text-sm); line-height: var(--leading-snug); -webkit-box-orient: vertical; -webkit-line-clamp: 3; line-clamp: 3; }
    .pv-foot { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-block-start: auto; padding-block-start: var(--space-1); }
    .pv-copy { display: inline-flex; align-items: center; gap: var(--space-1-5); }
  `,
})
export class PromptCardVisualComponent {
  private readonly notice = inject(ShellNotice);
  private copiedTimer: ReturnType<typeof setTimeout> | undefined;

  readonly items = input<readonly PromptCardItem[]>(PROMPT_VISUAL);
  readonly loading = input(false);
  readonly disabled = input(false);
  /** Accessible name of the list. */
  readonly label = input('');
  /** Heading level of the card titles, 1 to 6. */
  readonly level = input(3);
  /** Reports the prompt a person chose to use. */
  readonly used = output<PromptCardItem>();
  /** Reports the prompt that was copied to the clipboard. */
  readonly copied = output<PromptCardItem>();

  protected readonly fill = fillText;
  protected readonly copiedId = signal('');
  protected readonly status = signal('');
  protected readonly aria = computed(() => headingLevel(this.level()));
  protected readonly copy = computed(() => (localeSignal(), {
    group: t('aiCardGroupVisual'),
    use: t('aiCardUse'),
    useNamed: t('aiCardUseNamed'),
    copy: t('chatCopy'),
    copied: t('chatCopied'),
    copyNamed: t('aiCardCopyNamed'),
    copiedMsg: t('aiCardCopiedMsg'),
    usedMsg: t('aiCardUsedMsg'),
    empty: t('aiCardEmpty'),
  }));

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.copiedTimer));
  }

  protected use(item: PromptCardItem): void {
    if (this.disabled()) return;
    this.status.set(fillText(this.copy().usedMsg, { title: item.title }));
    this.used.emit(item);
  }

  protected async copyPrompt(item: PromptCardItem): Promise<void> {
    if (this.disabled()) return;
    if (await copyText(item.text)) {
      this.copiedId.set(item.id);
      this.status.set(fillText(this.copy().copiedMsg, { title: item.title }));
      clearTimeout(this.copiedTimer);
      this.copiedTimer = setTimeout(() => this.copiedId.set(''), 1500);
      this.copied.emit(item);
    } else {
      this.notice.warning(t('chatCopyFail'));
    }
  }
}
